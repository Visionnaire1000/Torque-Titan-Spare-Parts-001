import hashlib
import logging
import requests

from django.conf import settings
from django.core.cache import cache
from django.utils import timezone

from utils.celery_worker import celery

from app.models import Users

from utils.brevo_email import (
    send_admin_credentials_email,
    send_new_login_email,
    send_otp_email,
    send_order_confirmation_email,
    send_order_cancellation_email,
    send_order_status_email,
    send_account_locked_email,
    send_account_unlocked_email,
)


logger = logging.getLogger(__name__)


# ------------------------------------ EMAILS -----------------------------------
@celery.task(name="utils.tasks.send_email_task")
def send_email_task(
    user_email: str,
    otp_code: str,
    otp_type: str,
):
    return send_otp_email(user_email, otp_code, otp_type)


@celery.task(name="utils.tasks.send_admin_credentials_email_task")
def send_admin_credentials_email_task(
    user_email: str,
    password: str,
    role: str,
):
    return send_admin_credentials_email(user_email, password, role)


@celery.task(name="utils.tasks.send_order_confirmation_email_task")
def send_order_confirmation_email_task(
    user_email: str,
    order_id: str,
    total_price: str,
    payment_method: str,
):
    return send_order_confirmation_email(
        user_email,
        order_id,
        total_price,
        payment_method,
    )


@celery.task(name="utils.tasks.send_order_cancellation_email_task")
def send_order_cancellation_email_task(
    user_email: str,
    order_id: str,
    total_price: str,
    payment_method: str,
):
    return send_order_cancellation_email(
        user_email,
        order_id,
        total_price,
        payment_method,
    )


@celery.task(name="utils.tasks.send_order_status_email_task")
def send_order_status_email_task(
    user_email: str,
    order_id: str,
    order_status: str,
):
    return send_order_status_email(
        user_email,
        order_id,
        order_status,
    )


@celery.task(name="utils.tasks.send_new_login_email_task")
def send_new_login_email_task(
    user_email: str,
    ip_address: str,
    user_agent: str,
):
    return send_new_login_email(user_email, ip_address, user_agent)


@celery.task(name="utils.tasks.send_account_locked_email_task")
def send_account_locked_email_task(
    user_email: str,
    role: str,
):
    return send_account_locked_email(user_email, role)


@celery.task(name="utils.tasks.send_account_unlocked_email_task")
def send_account_unlocked_email_task(
    user_email: str,
    role: str,
):
    return send_account_unlocked_email(user_email, role)


# -------------------------- AUTOMATIC ADMIN LOCKING ----------------------------
@celery.task(name="utils.tasks.lock_expired_initial_admin_accounts")
def lock_expired_initial_admin_accounts():
    now = timezone.now()

    expired_accounts = Users.objects.filter(
        role__in=["admin", "super_admin"],
        initial_password_changed=False,
        initial_password_expires__isnull=False,
        initial_password_expires__lte=now,
        is_active=True,
    )

    locked_count = 0

    for user in expired_accounts.iterator():
        updated = Users.objects.filter(
            pk=user.pk,
            role__in=["admin", "super_admin"],
            initial_password_changed=False,
            initial_password_expires__isnull=False,
            initial_password_expires__lte=now,
            is_active=True,
        ).update(is_active=False)

        if not updated:
            continue

        send_account_locked_email_task.delay(
            user.email,
            user.role,
        )

        locked_count += 1

        logger.info(
            "Locked expired initial admin account: %s",
            user.email,
        )

    logger.info(
        "Expired initial admin account check completed. Accounts locked: %s",
        locked_count,
    )

    return locked_count


# -------------------------------- TRANSLATIONS ---------------------------------
SUPPORTED_TRANSLATION_LANGUAGES = {
    "en",
    "fr",
    "zh",
    "hi",
    "es",
    "pt",
    "de",
    "it",
    "ja",
    "ko",
    "ru",
    "tr",
    "nl",
}

MAX_TRANSLATION_LENGTH = 1500

AZURE_TRANSLATION_LANGUAGE_CODES = {
    "zh": "zh-Hans",
}


def get_translation_cache_key(
    text: str,
    source_language: str,
    target_language: str,
) -> str:
    normalized_text = text.strip()

    text_hash = hashlib.sha256(
        normalized_text.encode("utf-8")
    ).hexdigest()

    return (
        f"translation:{source_language}:{target_language}:{text_hash}"
    )


def _translate_direct(
    text: str,
    source_language: str,
    target_language: str,
) -> str:
    """Translate using Microsoft Azure Translator."""

    if len(text) > MAX_TRANSLATION_LENGTH:
        raise ValueError(
            f"Translation text exceeds {MAX_TRANSLATION_LENGTH} characters."
        )

    api_key = getattr(
        settings,
        "AZURE_TRANSLATOR_KEY",
        "",
    )

    region = getattr(
        settings,
        "AZURE_TRANSLATOR_REGION",
        "",
    )

    endpoint = getattr(
        settings,
        "AZURE_TRANSLATOR_ENDPOINT",
        "https://api.cognitive.microsofttranslator.com",
    ).rstrip("/")

    if not api_key:
        raise ValueError(
            "Azure Translator API key is not configured."
        )

    source_code = AZURE_TRANSLATION_LANGUAGE_CODES.get(
        source_language,
        source_language,
    )

    target_code = AZURE_TRANSLATION_LANGUAGE_CODES.get(
        target_language,
        target_language,
    )

    headers = {
        "Ocp-Apim-Subscription-Key": api_key,
        "Content-Type": "application/json",
    }

    if region:
        headers["Ocp-Apim-Subscription-Region"] = region

    response = requests.post(
        f"{endpoint}/translate",
        params={
            "api-version": "3.0",
            "from": source_code,
            "to": target_code,
        },
        headers=headers,
        json=[
            {
                "Text": text,
            }
        ],
        timeout=20,
    )

    response.raise_for_status()

    data = response.json()

    translated = (
        data[0]
        .get("translations", [{}])[0]
        .get("text")
    ) if data else None

    if not translated:
        raise ValueError(
            f"Azure returned an empty translation for "
            f"{source_language} -> {target_language}."
        )

    return translated


def _translate_text(
    text: str,
    source_language: str,
    target_language: str,
) -> str:
    """Translate text and cache the result in Redis."""

    if source_language == target_language:
        return text

    cache_key = get_translation_cache_key(
        text,
        source_language,
        target_language,
    )

    cached = cache.get(cache_key)

    if cached is not None:
        return cached

    translated = _translate_direct(
        text,
        source_language,
        target_language,
    )

    cache.set(
        cache_key,
        translated,
        timeout=None,
    )

    return translated


def _run_translation(
    text: str,
    source_language: str,
    target_language: str,
) -> dict:
    """Run translation and cache the result."""

    source_language = (
        source_language or "en"
    ).strip().lower()

    target_language = (
        target_language or "en"
    ).strip().lower()

    if not isinstance(text, str) or not text.strip():
        return {
            "original": text,
            "translated": text,
            "source_language": source_language,
            "target_language": target_language,
            "cached": False,
        }

    if (
        source_language not in SUPPORTED_TRANSLATION_LANGUAGES
        or target_language not in SUPPORTED_TRANSLATION_LANGUAGES
    ):
        raise ValueError(
            f"Unsupported translation language pair: "
            f"{source_language} -> {target_language}"
        )

    normalized_text = text.strip()

    if len(normalized_text) > MAX_TRANSLATION_LENGTH:
        raise ValueError(
            f"Translation text exceeds {MAX_TRANSLATION_LENGTH} characters."
        )

    if source_language == target_language:
        return {
            "original": text,
            "translated": text,
            "source_language": source_language,
            "target_language": target_language,
            "cached": False,
        }

    cache_key = get_translation_cache_key(
        normalized_text,
        source_language,
        target_language,
    )

    cached_translation = cache.get(cache_key)

    if cached_translation is not None:
        return {
            "original": text,
            "translated": cached_translation,
            "source_language": source_language,
            "target_language": target_language,
            "cached": True,
        }

    translated_text = _translate_direct(
        normalized_text,
        source_language,
        target_language,
    )

    cache.set(
        cache_key,
        translated_text,
        timeout=None,
    )

    logger.info(
        "Translation completed and cached: %s -> %s",
        source_language,
        target_language,
    )

    return {
        "original": text,
        "translated": translated_text,
        "source_language": source_language,
        "target_language": target_language,
        "cached": False,
    }


@celery.task(
    name="utils.tasks.translate_text",
)
def translate_text(
    text: str,
    target_language: str,
    source_language: str = "en",
):
    """Translate text, cache the result, and manage pending state."""

    normalized_source = (
        source_language or "en"
    ).strip().lower()

    normalized_target = (
        target_language or "en"
    ).strip().lower()

    pending_key = None

    try:
        pending_key = (
            f"{get_translation_cache_key(text, normalized_source, normalized_target)}"
            ":pending"
        )

        return _run_translation(
            text,
            normalized_source,
            normalized_target,
        )

    except Exception:
        logger.exception(
            "Translation failed from %s to %s.",
            normalized_source,
            normalized_target,
        )
        raise

    finally:
        if pending_key:
            cache.delete(pending_key)
