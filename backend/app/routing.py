from django.urls import path

from app.consumers import (
    BuyerConsumer,
    AdminConsumer,
    ReviewConsumer,
)


websocket_urlpatterns = [
    path(
        "ws/buyer/",
        BuyerConsumer.as_asgi(),
    ),
    path(
        "ws/admin/",
        AdminConsumer.as_asgi(),
    ),
    path(
        "ws/reviews/<uuid:sparepart_id>/",
        ReviewConsumer.as_asgi(),
    ),
]
