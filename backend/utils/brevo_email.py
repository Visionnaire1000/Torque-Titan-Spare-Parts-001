import html
from decimal import Decimal, InvalidOperation

from django.conf import settings
from django.core.mail import EmailMultiAlternatives


# -------------------------------- EMAIL STYLING -------------------------------
BRAND_NAME = "TORQUE TITAN"
BRAND_SUBTITLE = "SPARE PARTS"

PRIMARY_COLOR = "#172554"
ACCENT_COLOR = "#F97316"
BACKGROUND_COLOR = "#F3F4F6"
TEXT_COLOR = "#1F2937"
MUTED_COLOR = "#6B7280"


def _format_currency_amount(amount: str) -> str:
    try:
        return format(Decimal(str(amount)), ",")
    except (InvalidOperation, ValueError):
        return str(amount)


def _build_email_html(
    subject: str,
    message: str,
    highlight_label: str = "",
    highlight_value: str = "",
) -> str:
    safe_subject = html.escape(subject)
    safe_message = html.escape(message)

    message_html = safe_message.replace("\n", "<br>")

    highlight_html = ""

    if highlight_value:
        highlight_html = f"""
            <tr>
                <td style="padding: 10px 30px 24px;">
                    <div style="
                        background-color: #FFF7ED;
                        border: 1px solid #FED7AA;
                        border-radius: 10px;
                        padding: 22px;
                        text-align: center;
                    ">
                        <p style="
                            margin: 0 0 10px;
                            color: #9A3412;
                            font-size: 12px;
                            font-weight: 700;
                            letter-spacing: 1.5px;
                            text-transform: uppercase;
                        ">
                            {html.escape(highlight_label)}
                        </p>

                        <p style="
                            margin: 0;
                            color: #9A3412;
                            font-size: 28px;
                            font-weight: 800;
                            letter-spacing: 3px;
                            overflow-wrap: anywhere;
                        ">
                            {html.escape(highlight_value)}
                        </p>
                    </div>
                </td>
            </tr>
        """

    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="color-scheme" content="light">
        <title>{safe_subject}</title>
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: {BACKGROUND_COLOR};
        font-family: Arial, Helvetica, sans-serif;
        color: {TEXT_COLOR};
    ">
        <table
            role="presentation"
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="background-color: {BACKGROUND_COLOR};"
        >
            <tr>
                <td align="center" style="padding: 35px 15px;">

                    <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                        style="
                            max-width: 600px;
                            background-color: #FFFFFF;
                            border-radius: 12px;
                            overflow: hidden;
                        "
                    >

                        <tr>
                            <td style="
                                background-color: {PRIMARY_COLOR};
                                padding: 28px 30px;
                                text-align: center;
                                border-bottom: 4px solid {ACCENT_COLOR};
                            ">
                                <h1 style="
                                    margin: 0;
                                    color: #FFFFFF;
                                    font-size: 25px;
                                    font-weight: 800;
                                    letter-spacing: 2px;
                                ">
                                    {BRAND_NAME}
                                </h1>

                                <p style="
                                    margin: 6px 0 0;
                                    color: #CBD5E1;
                                    font-size: 11px;
                                    font-weight: 600;
                                    letter-spacing: 3px;
                                ">
                                    {BRAND_SUBTITLE}
                                </p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 32px 30px 15px;">
                                <h2 style="
                                    margin: 0;
                                    color: {PRIMARY_COLOR};
                                    font-size: 22px;
                                    font-weight: 700;
                                    line-height: 1.4;
                                ">
                                    {safe_subject}
                                </h2>
                            </td>
                        </tr>

                        <tr>
                            <td style="
                                padding: 10px 30px 25px;
                                color: {TEXT_COLOR};
                                font-size: 15px;
                                line-height: 1.8;
                                overflow-wrap: anywhere;
                            ">
                                {message_html}
                            </td>
                        </tr>

                        {highlight_html}

                        <tr>
                            <td style="
                                background-color: #F9FAFB;
                                border-top: 1px solid #E5E7EB;
                                padding: 23px 30px;
                                text-align: center;
                            ">
                                <p style="
                                    margin: 0 0 8px;
                                    color: {PRIMARY_COLOR};
                                    font-size: 13px;
                                    font-weight: 700;
                                    letter-spacing: 1px;
                                ">
                                    TORQUE TITAN SPARE PARTS
                                </p>

                                <p style="
                                    margin: 0;
                                    color: {MUTED_COLOR};
                                    font-size: 12px;
                                    line-height: 1.7;
                                ">
                                    This is an automated email.
                                    Please do not reply directly to this message.
                                </p>

                                <p style="
                                    margin: 12px 0 0;
                                    color: #9CA3AF;
                                    font-size: 11px;
                                ">
                                    &copy; Torque Titan. All rights reserved.
                                </p>
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>
    </body>
    </html>
    """


def _send_email(
    to_email: str,
    subject: str,
    message: str,
    highlight_label: str = "",
    highlight_value: str = "",
) -> bool:
    html_message = _build_email_html(
        subject=subject,
        message=message,
        highlight_label=highlight_label,
        highlight_value=highlight_value,
    )

    email = EmailMultiAlternatives(
        subject=subject,
        body=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[to_email],
    )

    email.attach_alternative(html_message, "text/html")

    return email.send(fail_silently=False) == 1


# -------------------------------- OTP EMAILS -----------------------------------
def send_otp_email(
    to_email: str,
    otp_code: str,
    otp_type: str,
):
    if otp_type == "verify_account":
        subject = "Verify Your Torque Titan Spares Account"
        message = (
            "Hello,\n\n"
            "Thank you for creating a Torque Titan account.\n\n"
            "Use the verification code below to verify your account.\n\n"
            "This OTP expires in 5 minutes.\n\n"
            "If you did not create this account, you can ignore this email."
        )

        highlight_label = "Account Verification Code"

    elif otp_type == "forgot_password":
        subject = "Your Password Reset Code"
        message = (
            "Hello,\n\n"
            "We received a request to reset your password.\n\n"
            "Use the code below to continue resetting your password.\n\n"
            "This OTP expires in 5 minutes.\n\n"
            "If you did not request a password reset, you can ignore this email."
        )

        highlight_label = "Password Reset Code"

    elif otp_type == "change_password":
        subject = "Your Password Change Code"
        message = (
            "Hello,\n\n"
            "We received a request to change your account password.\n\n"
            "Use the code below to verify this request.\n\n"
            "This OTP expires in 5 minutes.\n\n"
            "If you did not request a password change, please secure your account."
        )

        highlight_label = "Password Change Code"

    elif otp_type == "delete_account":
        subject = "Your Account Deletion Verification Code"
        message = (
            "Hello,\n\n"
            "We received a request to delete your Torque Titan account.\n\n"
            "Use the code below to verify this request.\n\n"
            "This OTP expires in 5 minutes.\n\n"
            "If you did not request account deletion, please secure your account immediately."
        )

        highlight_label = "Account Deletion Code"

    else:
        return False

    return _send_email(
        to_email,
        subject,
        message,
        highlight_label=highlight_label,
        highlight_value=otp_code,
    )


# --------------------------- ADMIN ACCOUNT EMAILS -----------------------------
def send_admin_credentials_email(
    to_email: str,
    password: str,
    role: str,
):
    role_display = (
        "Super Admin"
        if role == "super_admin"
        else "Admin"
    )

    subject = "Your Torque Titan Admin Account Credentials"

    message = (
        f"Hello,\n\n"
        f"Your Torque Titan {role_display} account has been created.\n\n"
        f"Account email: {to_email}\n"
        f"Account role: {role_display}\n\n"
        "IMPORTANT SECURITY INFORMATION\n\n"
        "This is your initial account password.\n"
        "You must change your password within 12 hours.\n"
        "If you do not change your password within 12 hours, "
        "your account will be locked.\n\n"
        "Please log in and change your initial password immediately."
    )

    return _send_email(
        to_email,
        subject,
        message,
        highlight_label="Temporary Password",
        highlight_value=password,
    )


def send_account_locked_email(
    to_email: str,
    role: str,
):
    role_display = (
        "Super Admin"
        if role == "super_admin"
        else "Admin"
    )

    subject = "Your Torque Titan Admin Account Has Been Locked"

    message = (
        f"Hello,\n\n"
        f"Your Torque Titan {role_display} account has been locked.\n\n"
        "Your initial password was not changed within the required "
        "12-hour period after your account was created.\n\n"
        "For security reasons, access to your account has been restricted.\n\n"
        "Please contact an authorized administrator to request that "
        "your account be unlocked.\n\n"
        "Once your account has been unlocked, log in and change your "
        "initial password immediately."
    )

    return _send_email(to_email, subject, message)


def send_account_unlocked_email(
    to_email: str,
    role: str,
):
    role_display = (
        "Super Admin"
        if role == "super_admin"
        else "Admin"
    )

    subject = "Your Torque Titan Admin Account Has Been Unlocked"

    message = (
        f"Hello,\n\n"
        f"Your Torque Titan {role_display} account has been unlocked.\n\n"
        "You can now log in to your account again.\n\n"
        "For security reasons, please change your initial password "
        "immediately if you have not already done so.\n\n"
        "If you did not request or expect this change, please contact "
        "your system administrator."
    )

    return _send_email(to_email, subject, message)


# ------------------------------- ORDER EMAILS ---------------------------------
def send_order_confirmation_email(
    to_email: str,
    order_id: str,
    total_price: str,
    payment_method: str,
):
    payment_method_display = {
        "stripe": "Card",
        "card": "Card",
        "mpesa": "M-PESA",
        "airtel": "Airtel Money",
        "paypal": "PayPal",
    }.get(
        str(payment_method).lower(),
        str(payment_method).title(),
    )

    formatted_total = _format_currency_amount(total_price)

    subject = "Your Order Has Been Confirmed"

    message = (
        "Hello,\n\n"
        "Your payment has been successfully received and your "
        "Torque Titan order has been confirmed.\n\n"
        f"Order ID: {order_id}\n"
        "Payment Status: Paid\n"
        f"Payment Method: {payment_method_display}\n"
        f"Order Total: KES {formatted_total}\n\n"
        "Thank you for shopping with Torque Titan!"
    )

    return _send_email(to_email, subject, message)


def send_order_cancellation_email(
    to_email: str,
    order_id: str,
    total_price: str,
    payment_method: str,
):
    payment_method_lower = str(payment_method).lower()

    payment_method_display = {
        "stripe": "Card",
        "card": "Card",
        "mpesa": "M-PESA",
        "airtel": "Airtel Money",
        "paypal": "PayPal",
    }.get(
        payment_method_lower,
        str(payment_method).title(),
    )

    formatted_total = _format_currency_amount(total_price)

    subject = "Your Order Has Been Cancelled"

    if payment_method_lower in ["mpesa", "airtel"]:
        refund_message = (
            "Your refund has been initiated and is currently being "
            "processed by Paystack. The refund will be completed once "
            "Paystack finishes processing it."
        )
    else:
        refund_message = "Your refund has been issued."

    message = (
        "Hello,\n\n"
        "Your Torque Titan order has been successfully cancelled.\n\n"
        f"Order ID: {order_id}\n"
        "Order Status: Cancelled\n"
        f"Payment Method: {payment_method_display}\n"
        f"Order Total: KES {formatted_total}\n\n"
        f"{refund_message}\n\n"
        "Thank you for shopping with Torque Titan."
    )

    return _send_email(to_email, subject, message)


def send_order_status_email(
    to_email: str,
    order_id: str,
    order_status: str,
):
    if order_status == "shipped":
        subject = "Your Order Has Been Shipped"

        message = (
            "Hello,\n\n"
            "Good news! Your Torque Titan order has been shipped.\n\n"
            f"Order ID: {order_id}\n"
            "Order Status: Shipped\n\n"
            "Your order is now on its way. Thank you for shopping with us!"
        )

    elif order_status == "delivered":
        subject = "Your Order Has Been Delivered"

        message = (
            "Hello,\n\n"
            "Your Torque Titan order has been successfully delivered.\n\n"
            f"Order ID: {order_id}\n"
            "Order Status: Delivered\n\n"
            "Thank you for shopping with Torque Titan!"
        )

    else:
        return False

    return _send_email(to_email, subject, message)


# ---------------------------- ACCOUNT SECURITY EMAILS -------------------------
def send_new_login_email(
    to_email: str,
    ip_address: str,
    user_agent: str,
):
    subject = "New Login to Your Torque Titan Account"

    message = (
        "Hello,\n\n"
        "A new login to your Torque Titan account was detected.\n\n"
        f"IP Address: {ip_address}\n"
        f"Device / Browser: {user_agent}\n\n"
        "If this was you, no action is required.\n\n"
        "If you do not recognize this login, please change your "
        "password immediately and review your account activity."
    )

    return _send_email(to_email, subject, message)
