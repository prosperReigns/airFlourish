from decimal import Decimal, InvalidOperation

def to_decimal(value):
    """
    Safely convert value to Decimal.
    """
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        return None
