import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..db import get_session
from ..models import Intake
from ..schemas import IntakeOut, IntakeStatus, IntakeStatusIn
from ..security import require_admin

router = APIRouter(prefix="/v1/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/intakes", response_model=list[IntakeOut])
async def list_intakes(
    status: IntakeStatus | None = None,
    service: str | None = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    session: AsyncSession = Depends(get_session),
):
    q = select(Intake).options(selectinload(Intake.client), selectinload(Intake.services)).order_by(Intake.created_at.desc())
    if status:
        q = q.where(Intake.status == status)
    if service:
        q = q.where(Intake.services.any(service=service))
    rows = (await session.execute(q.limit(limit).offset(offset))).scalars().all()
    return rows


@router.patch("/intakes/{intake_id}", response_model=IntakeOut)
async def update_status(intake_id: uuid.UUID, body: IntakeStatusIn, session: AsyncSession = Depends(get_session)):
    q = select(Intake).options(selectinload(Intake.client), selectinload(Intake.services)).where(Intake.id == intake_id)
    intake = (await session.execute(q)).scalar_one_or_none()
    if intake is None:
        raise HTTPException(404, "Intake not found")
    intake.status = body.status
    await session.commit()
    return intake
