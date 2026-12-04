from pydantic import BaseModel, Field


class HireRouteEstimateRequest(BaseModel):
    pickup: str = Field(min_length=2, max_length=512)
    destination: str = Field(min_length=2, max_length=512)


class HireRouteEstimateOut(BaseModel):
    pickup: str
    destination: str
    distance_meters: int
    distance_km: float
    duration_seconds: int
    duration_text: str
    toll_inr: float
    tolls_present: bool
    toll_source: str
    provider: str
