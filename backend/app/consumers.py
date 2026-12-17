from channels.generic.websocket import AsyncJsonWebsocketConsumer


class BuyerConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope["user"]

        if not user.is_authenticated or user.role != "buyer":
            await self.close(code=4401)
            return

        self.group_name = f"buyer_{user.id}"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name,
        )

        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name,
            )

    async def order_status_updated(self, event):
        await self.send_json(event["data"])

    async def cart_item_removed(self, event):
        await self.send_json(event["data"])

    async def cart_item_unavailable(self, event):
        await self.send_json(event["data"])

    async def review_reaction_notification(self, event):
        await self.send_json(event["data"])


class AdminConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope["user"]

        if (
            not user.is_authenticated
            or user.role not in ["admin", "super_admin"]
        ):
            await self.close(code=4401)
            return

        self.group_name = "admin_notifications"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name,
        )

        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name,
            )

    async def admin_new_review(self, event):
        await self.send_json({
            "type": "admin_new_review",
            "data": event["data"],
        })

    async def admin_review_counts_updated(self, event):
        await self.send_json({
            "type": "admin_review_counts_updated",
            "data": event["data"],
        })

    async def admin_order_updated(self, event):
        await self.send_json({
            "type": "admin_order_updated",
            "data": event["data"],
        })

    async def admin_revenue_analytics_updated(self, event):
        await self.send_json({
            "type": "admin_revenue_analytics_updated",
            "data": event["data"],
        })


class ReviewConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope["user"]

        if user.is_authenticated and user.role not in [
            "buyer",
            "admin",
            "super_admin",
        ]:
            await self.close(code=4401)
            return

        self.sparepart_id = self.scope["url_route"]["kwargs"][
            "sparepart_id"
        ]

        self.group_name = f"sparepart_{self.sparepart_id}"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name,
        )

        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name,
            )

    async def review_created(self, event):
        await self.send_json(event["data"])

    async def review_updated(self, event):
        await self.send_json(event["data"])

    async def review_deleted(self, event):
        await self.send_json(event["data"])

    async def review_reaction_updated(self, event):
        await self.send_json(event["data"])
