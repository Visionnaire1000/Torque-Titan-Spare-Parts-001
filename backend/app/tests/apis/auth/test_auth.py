import pytest

from django.conf import settings

from rest_framework.test import APIClient

from app.models import Users

@pytest.fixture
def client():
    return APIClient()

@pytest.fixture
def user():
    user = Users(
        email="buyer@example.com",
        email_verified=True,
        auth_provider="local",
        role="buyer",
    )
    user.set_password("OldPassword123!")
    user.save()

    return user

@pytest.fixture
def unverified_user():
    user = Users(
        email="unverified@example.com",
        email_verified=False,
        auth_provider="local",
        role="buyer",
    )
    user.set_password("OldPassword123!")
    user.save()

    return user

# REGISTER
@pytest.mark.django_db
def test_register_requires_email_and_password(client):
    response = client.post(
        "/register/",
        {},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["error"] == (
        "Email and password are required"
    )

@pytest.mark.django_db
def test_register_requires_password(client):
    response = client.post(
        "/register/",
        {"email": "user@example.com"},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["error"] == (
        "Email and password are required"
    )

@pytest.mark.django_db
def test_register_rejects_invalid_password(client):
    response = client.post(
        "/register/",
        {
            "email": "new@example.com",
            "password": "weakpassword",
        },
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["code"] == (
        "auth.password_policy_invalid"
    )

# LOGIN
@pytest.mark.django_db
def test_login_requires_email_and_password(client):
    response = client.post(
        "/login/",
        {},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["error"] == (
        "Email and password are required"
    )

@pytest.mark.django_db
def test_login_invalid_credentials(client, user):
    response = client.post(
        "/login/",
        {
            "email": user.email,
            "password": "WrongPassword123!",
        },
        format="json",
    )

    assert response.status_code == 401
    assert response.json()["error"] == (
        "Invalid email or password"
    )

@pytest.mark.django_db
def test_login_unknown_user(client):
    response = client.post(
        "/login/",
        {
            "email": "missing@example.com",
            "password": "Password123!",
        },
        format="json",
    )

    assert response.status_code == 401
    assert response.json()["error"] == (
        "Invalid email or password"
    )

@pytest.mark.django_db
def test_unverified_user_cannot_login(
    client,
    unverified_user,
):
    response = client.post(
        "/login/",
        {
            "email": unverified_user.email,
            "password": "OldPassword123!",
        },
        format="json",
    )

    assert response.status_code == 403
    assert response.json()["error"] == (
        "Please verify your email before logging in"
    )

@pytest.mark.django_db
def test_login_successful(client, user):
    response = client.post(
        "/login/",
        {
            "email": user.email,
            "password": "OldPassword123!",
        },
        format="json",
    )

    assert response.status_code == 200
    assert "access" in response.json()
    assert response.json()["code"] == (
        "auth.login_successful"
    )
    assert response.json()["message"] == "Login successful"
    assert settings.REFRESH_COOKIE_NAME in response.cookies

# GOOGLE LOGIN
@pytest.mark.django_db
def test_google_login_requires_credential(client):
    response = client.post(
        "/auth/google/",
        {},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["error"] == (
        "Google credential is required."
    )

# TOKEN REFRESH
@pytest.mark.django_db
def test_token_refresh_requires_cookie(client):
    response = client.post(
        "/token/refresh/",
        {},
        format="json",
    )

    assert response.status_code == 401
    assert response.json()["error"] == (
        "Refresh token not found"
    )

@pytest.mark.django_db
def test_token_refresh_invalid_cookie(client):
    client.cookies[
        settings.REFRESH_COOKIE_NAME
    ] = "invalid-refresh-token"

    response = client.post(
        "/token/refresh/",
        {},
    )

    assert response.status_code == 401
    assert response.json()["error"] == (
        "Invalid or expired refresh token"
    )

# CHANGE PASSWORD
@pytest.mark.django_db
def test_change_password_requires_authentication(client):
    response = client.post(
        "/change-password/",
        {},
        format="json",
    )

    assert response.status_code == 401

@pytest.mark.django_db
def test_change_password_requires_password_fields(
    client,
    user,
):
    client.force_authenticate(user=user)

    response = client.post(
        "/change-password/",
        {},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["error"] == (
        "Current password and new password are required."
    )

@pytest.mark.django_db
def test_change_password_sends_otp(
    client,
    user,
):
    client.force_authenticate(user=user)

    response = client.post(
        "/change-password/",
        {
            "current_password": "OldPassword123!",
            "new_password": "NewPassword123!",
        },
        format="json",
    )

    assert response.status_code == 200

    data = response.json()

    assert data["code"] == "auth.otp_sent"
    assert data["message"] == "OTP sent to your email"
    assert "wait_seconds" in data

# DELETE ACCOUNT
@pytest.mark.django_db
def test_delete_account_requires_authentication(client):
    response = client.post(
        "/delete-account/",
        {},
        format="json",
    )

    assert response.status_code == 401

@pytest.mark.django_db
def test_delete_account_sends_otp(
    client,
    user,
):
    client.force_authenticate(user=user)

    response = client.post(
        "/delete-account/",
        {},
        format="json",
    )

    assert response.status_code == 200
    assert response.json()["code"] == "auth.otp_sent"
    assert response.json()["message"] == (
        "OTP sent to your email"
    )
