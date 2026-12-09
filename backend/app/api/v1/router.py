from fastapi import APIRouter

from app.api.v1 import (
    auth,
    enquiry_activity,
    forex_requests,
    health,
    hire_fleet,
    hire_quotes,
    hire_requests,
    office_finance,
    office_masters,
    office_operations,
    backoffice_access,
    staff_leads,
    ticket_requests,
    tour_requests,
    vehicle_alerts,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router, prefix="/api/v1")
api_router.include_router(hire_fleet.router, prefix="/api/v1")
api_router.include_router(hire_quotes.router, prefix="/api/v1")
api_router.include_router(hire_requests.router, prefix="/api/v1")
api_router.include_router(ticket_requests.router, prefix="/api/v1")
api_router.include_router(forex_requests.router, prefix="/api/v1")
api_router.include_router(tour_requests.router, prefix="/api/v1")
api_router.include_router(staff_leads.router, prefix="/api/v1")
api_router.include_router(enquiry_activity.router, prefix="/api/v1")
api_router.include_router(office_masters.router, prefix="/api/v1")
api_router.include_router(office_operations.router, prefix="/api/v1")
api_router.include_router(office_finance.router, prefix="/api/v1")
api_router.include_router(backoffice_access.router, prefix="/api/v1")
api_router.include_router(vehicle_alerts.router, prefix="/api/v1")
