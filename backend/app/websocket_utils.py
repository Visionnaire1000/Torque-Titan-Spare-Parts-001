import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

logger = logging.getLogger(__name__)


def broadcast_event(group_name, event_type, data):
    def send_event():
        try:
            channel_layer = get_channel_layer()

            if channel_layer is None:
                return

            async_to_sync(channel_layer.group_send)(
                group_name,
                {
                    "type": event_type,
                    "data": data,
                },
            )

        except Exception:
            logger.exception(
                "WebSocket broadcast failed: %s",
                event_type,
            )

    transaction.on_commit(send_event)


def broadcast_buyer_event(user_id, event_type, data):
    broadcast_event(
        f"buyer_{user_id}",
        event_type,
        data,
    )


def broadcast_admin_event(event_type, data):
    broadcast_event(
        "admin_notifications",
        event_type,
        data,
    )


def broadcast_review_event(sparepart_id, event_type, data):
    broadcast_event(
        f"sparepart_{sparepart_id}",
        event_type,
        data,
    )


def broadcast_admin_review_counts():
    def send_counts():
        from django.db.models import Count, Q

        from app.models import Reviews

        counts = Reviews.objects.aggregate(
            total_reviews=Count("id"),
            comments_count=Count(
                "id",
                filter=(
                    Q(comment__isnull=False)
                    & ~Q(comment="")
                ),
            ),
            ratings_count=Count(
                "id",
                filter=Q(rating__isnull=False),
            ),
        )

        broadcast_admin_event(
            "admin_review_counts_updated",
            counts,
        )

    transaction.on_commit(send_counts)
