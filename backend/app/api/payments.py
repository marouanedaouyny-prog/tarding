from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
import stripe
from app.core.config import settings

router = APIRouter()

# For a real implementation, you would use settings.STRIPE_SECRET_KEY
# If none is set, we will use a hardcoded test key or just mock the response
# Actually, since we might not have a test key, let's just mock the stripe URL if the key is missing.

stripe.api_key = settings.STRIPE_SECRET_KEY

class CreateCheckoutSessionRequest(BaseModel):
    poster_id: str
    city: str
    theme: str

class CheckoutSessionResponse(BaseModel):
    url: str

@router.post("/create-checkout-session", response_model=CheckoutSessionResponse)
async def create_checkout_session(request: CreateCheckoutSessionRequest):
    """
    Create a Stripe Checkout Session to pay for the high-res poster download.
    """
    if not stripe.api_key:
        # Mock payment flow since no keys are configured
        # Direct the user to a mock success page we will create on the frontend
        mock_url = f"http://localhost:3000/payment/success?session_id=mock_session_123&poster_id={request.poster_id}"
        return CheckoutSessionResponse(url=mock_url)

    try:
        # Create a real Stripe Checkout Session
        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[
                {
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {
                            'name': f'High-Resolution Map Poster: {request.city} ({request.theme})',
                            'description': 'Download your beautiful poster in 300 DPI, print-ready format.',
                            'images': [], # Could pass image preview URL
                        },
                        'unit_amount': 299, # $2.99
                    },
                    'quantity': 1,
                },
            ],
            mode='payment',
            success_url=f"http://localhost:3000/payment/success?session_id={{CHECKOUT_SESSION_ID}}&poster_id={request.poster_id}",
            cancel_url=f"http://localhost:3000/?canceled=true",
        )
        return CheckoutSessionResponse(url=checkout_session.url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/webhook")
async def stripe_webhook(request: Request):
    """
    Webhook to handle successful payments from Stripe.
    """
    if not stripe.api_key or not settings.STRIPE_WEBHOOK_SECRET:
        return {"status": "mock"}
        
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError as e:
        # Invalid payload
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the checkout.session.completed event
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        # You can fulfill the order here (e.g. generate the high-res link, email it)
        print(f"Payment success for session: {session.get('id')}")

    return {"status": "success"}
