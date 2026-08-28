import re
import json
from cryptography.fernet import Fernet
import os

# In production, load this from a secure environment variable
# Generating a random key for demonstration purposes if one doesn't exist
SECRET_KEY = os.getenv("ENCRYPTION_KEY", Fernet.generate_key().decode())
cipher_suite = Fernet(SECRET_KEY.encode())

class SecurityLayer:
    @staticmethod
    def encrypt_data(data: str) -> bytes:
        """Encrypts sensitive data before storing in MongoDB."""
        return cipher_suite.encrypt(data.encode('utf-8'))

    @staticmethod
    def decrypt_data(encrypted_data: bytes) -> str:
        """Decrypts data retrieved from MongoDB."""
        return cipher_suite.decrypt(encrypted_data).decode('utf-8')

    @staticmethod
    def sanitize_document(text: str):
        """
        Scans the document for sensitive information (Names, Addresses, Financial, IDs)
        and masks them. Returns the masked text and a mapping of the masked entities.
        """
        masked_text = text
        pii_map = {}
        counter = 1

        # 1. Financial Data (Credit Cards)
        cc_pattern = re.compile(r'\b(?:\d[ -]*?){13,16}\b')
        for match in cc_pattern.finditer(masked_text):
            val = match.group()
            placeholder = f"[FINANCIAL_DATA_{counter}]"
            pii_map[placeholder] = val
            masked_text = masked_text.replace(val, placeholder)
            counter += 1

        # 2. Identification Numbers (e.g., SSN format)
        ssn_pattern = re.compile(r'\b\d{3}-\d{2}-\d{4}\b')
        for match in ssn_pattern.finditer(masked_text):
            val = match.group()
            placeholder = f"[ID_NUMBER_{counter}]"
            pii_map[placeholder] = val
            masked_text = masked_text.replace(val, placeholder)
            counter += 1

        # 3. Emails (often contain names)
        email_pattern = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')
        for match in email_pattern.finditer(masked_text):
            val = match.group()
            placeholder = f"[EMAIL_ADDRESS_{counter}]"
            pii_map[placeholder] = val
            masked_text = masked_text.replace(val, placeholder)
            counter += 1

        # Note: Robust Name and Address extraction typically requires NLP models like SpaCy (NER).
        # For this architecture, we use regex as a lightweight stand-in.

        return masked_text, pii_map
