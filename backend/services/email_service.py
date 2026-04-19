import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from dotenv import load_dotenv

def send_email(to_address: str, subject: str, body: str) -> dict:
    """Send a plain-text email via SMTP with STARTTLS."""
    load_dotenv() # Ensure the latest .env values are loaded
    
    server_addr = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    port        = int(os.getenv("SMTP_PORT", "587"))
    username    = os.getenv("SMTP_USERNAME", "")
    password    = os.getenv("SMTP_PASSWORD", "")

    if not username or not password:
        return {"status": "skipped", "message": "SMTP credentials not configured"}

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = username
        msg["To"]      = to_address
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP(server_addr, port) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(username, password)
            server.sendmail(username, to_address, msg.as_string())

        return {"status": "sent", "message": f"Email delivered to {to_address}"}

    except smtplib.SMTPAuthenticationError:
        return {"status": "failed", "message": "SMTP authentication failed — check credentials"}
    except smtplib.SMTPException as e:
        return {"status": "failed", "message": f"SMTP error: {str(e)}"}
    except Exception as e:
        return {"status": "failed", "message": f"Unexpected error: {str(e)}"}
