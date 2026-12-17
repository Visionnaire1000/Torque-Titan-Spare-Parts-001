import pytest
from rest_framework.test import APIClient

from app.models import Users, SpareParts

@pytest.fixture
def client():
    return APIClient()

@pytest.fixture
def admin():
    user = Users(
        email="admin@example.com",
        role="admin",
        email_verified=True,
        auth_provider="local",
    )
    user.set_password("TestPassword123!")
    user.save()
    return user

@pytest.fixture
def super_admin():
    user = Users(
        email="superadmin@example.com",
        role="super_admin",
        email_verified=True,
        auth_provider="local",
    )
    user.set_password("TestPassword123!")
    user.save()
    return user

@pytest.fixture
def buyer():
    user = Users(
        email="buyer@example.com",
        role="buyer",
        email_verified=True,
        auth_provider="local",
    )
    user.set_password("TestPassword123!")
    user.save()
    return user

@pytest.fixture
def sparepart():
    return SpareParts.objects.create(
        category="tyre",
        vehicle_type="sedan",
        brand="Michelin",
        colour="Black",
        buying_price=20000,
        marked_price=25000,
        image="https://example.com/tyre.jpg",
        description="Premium tyre",
    )

@pytest.mark.django_db
def test_unauthenticated_user_cannot_create_sparepart(client):
    response = client.post("/admin/spareparts/", {}, format="multipart")

    assert response.status_code == 401

@pytest.mark.django_db
def test_buyer_cannot_create_sparepart(client, buyer):
    client.force_authenticate(user=buyer)

    response = client.post("/admin/spareparts/", {}, format="multipart")

    assert response.status_code == 403
    assert response.data["error"] == "Admins only"

@pytest.mark.django_db
@pytest.mark.parametrize(
    "field,value",
    [
        ("buying_price", "invalid"),
        ("marked_price", "invalid"),
        ("buying_price", "-100"),
        ("marked_price", "-100"),
        ("buying_price", "200.50"),
        ("marked_price", "250.50"),
    ],
)
def test_admin_cannot_create_sparepart_with_invalid_prices(
    client,
    admin,
    field,
    value,
):
    client.force_authenticate(user=admin)

    data = {
        "category": "brakes",
        "vehicle_type": "suv",
        "brand": "Brembo",
        "colour": "Red",
        "buying_price": "30000",
        "marked_price": "40000",
    }
    data[field] = value

    response = client.post("/admin/spareparts/", data, format="multipart")

    assert response.status_code == 400

@pytest.mark.django_db
def test_buyer_cannot_update_sparepart(client, buyer, sparepart):
    client.force_authenticate(user=buyer)

    response = client.put(
        f"/admin/spareparts/{sparepart.id}/",
        {"brand": "Updated Michelin"},
        format="multipart",
    )

    assert response.status_code == 403
    assert response.data["error"] == "Admins only"

@pytest.mark.django_db
@pytest.mark.parametrize(
    "field,value",
    [
        ("buying_price", "invalid"),
        ("buying_price", "-100"),
        ("buying_price", "200.50"),
        ("marked_price", "invalid"),
        ("marked_price", "-100"),
        ("marked_price", "250.50"),
    ],
)
def test_admin_cannot_update_sparepart_with_invalid_prices(
    client,
    admin,
    sparepart,
    field,
    value,
):
    client.force_authenticate(user=admin)

    response = client.put(
        f"/admin/spareparts/{sparepart.id}/",
        {field: value},
        format="multipart",
    )

    assert response.status_code == 400

@pytest.mark.django_db
def test_admin_cannot_update_sparepart_without_changes(
    client,
    admin,
    sparepart,
):
    client.force_authenticate(user=admin)

    data = {
        "category": "tyre",
        "vehicle_type": "sedan",
        "brand": "Michelin",
        "colour": "Black",
        "buying_price": "20000",
        "marked_price": "25000",
        "description": "Premium tyre",
    }

    response = client.put(
        f"/admin/spareparts/{sparepart.id}/",
        data,
        format="multipart",
    )

    assert response.status_code == 400
    assert response.data["error"] == (
        "No changes detected. Update at least one field before saving."
    )

@pytest.mark.django_db
def test_buyer_cannot_delete_sparepart(client, buyer, sparepart):
    client.force_authenticate(user=buyer)

    response = client.delete(
        f"/admin/spareparts/{sparepart.id}/"
    )

    assert response.status_code == 403
    assert response.data["error"] == "Admins only"

@pytest.mark.django_db
def test_admin_can_soft_delete_sparepart(client, admin, sparepart):
    client.force_authenticate(user=admin)

    response = client.delete(
        f"/admin/spareparts/{sparepart.id}/"
    )

    assert response.status_code == 200

    sparepart.refresh_from_db()
    assert sparepart.is_deleted is True

@pytest.mark.django_db
def test_admin_cannot_delete_nonexistent_sparepart(client, admin):
    client.force_authenticate(user=admin)

    response = client.delete(
        "/admin/spareparts/00000000-0000-0000-0000-000000000000/"
    )

    assert response.status_code == 404
    assert response.data["error"] == "Spare part not found"
