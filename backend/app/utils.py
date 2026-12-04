from app.models.document import Document
from app.models.payment import Payment

def can_application_be_approved(application):
    """
    Business logic helper to determine if an application is ready for final approval.
    """
    required_docs = {'passport', 'aadhaar', 'photo', 'medical_certificate'}
    
    # 1. Check if all required documents are present and verified
    # Get all verified documents for this application
    verified_docs = set(d.doc_type for d in application.documents if d.status == 'verified')
    
    if not required_docs.issubset(verified_docs):
        return False
        
    # 2. Check if at least one payment is paid
    has_paid_payment = any(p.status == 'paid' for p in application.payments)
    
    if not has_paid_payment:
        return False
        
    return True
