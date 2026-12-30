"""Scope 1 — direct emissions (PROMPT_CLAUDE_CODE.md §5.1):

    E_direct = Σ_i (Q_i × NCV_i × EF_i) + E_process − E_captured + E_flare + E_fugitive + E_n2o

Fuel combustion/feedstock-with-combustion quantities are per functional
unit; process/flare/fugitive/captured/N2O figures are annual site totals,
normalized here by dividing by `actual_output_t`.
"""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

from ecobalance_core import reference, units
from ecobalance_core.gwp import GWP_CH4, GWP_N2O
from ecobalance_core.models import CalculationInput, FuelInput


@dataclass(frozen=True)
class Scope1Result:
    total_kg_co2_per_unit: Decimal
    fuel_combustion_kg_co2_per_unit: Decimal
    process_kg_co2_per_unit: Decimal


def _fuel_emission_kg_co2(fuel_input: FuelInput) -> Decimal:
    factor = reference.get_fuel(fuel_input.fuel_id)
    ncv = fuel_input.ncv_override_mj_per_unit or factor.ncv_mj_per_unit
    ef = fuel_input.ef_override_kg_co2_per_gj or factor.ef_kg_co2_per_gj

    if factor.unit == "thousand_m3":
        energy_gj = units.thousand_m3_to_gj(fuel_input.quantity, ncv)
    else:
        # ncv_mj_per_unit for solid/liquid fuels is MJ per tonne; convert via kg.
        ncv_per_kg = ncv / Decimal(1000)
        energy_gj = units.mass_to_gj(fuel_input.quantity, ncv_per_kg)

    return energy_gj * ef


def feedstock_co2(data: CalculationInput, route_id: str | None) -> Decimal:
    # A reported process total already includes conversion of the feedstock.
    if data.product_id != "ammonia" or (data.process and data.process.co2_process_t_per_year):
        return Decimal(0)

    total = Decimal(0)
    for row in data.raw_materials:
        kg = units.tonnes_to_kg(row.quantity_t_per_unit)
        if route_id == "ammonia__smr" and row.material_id == "natural_gas_feedstock":
            total += kg * 44 / 16
        elif route_id == "ammonia__coal_gasification" and row.material_id == "coal_feedstock":
            total += kg * 44 / 12
        elif (
            route_id == "ammonia__oil_residue_gasification"
            and row.material_id == "oil_residue_feedstock"
            and row.carbon_content_pct is not None
        ):
            total += kg * row.carbon_content_pct / 100 * 44 / 12
    return total


def calculate(calculation_input: CalculationInput) -> Scope1Result:
    fuel_emissions = sum(
        (
            _fuel_emission_kg_co2(fuel)
            for fuel in calculation_input.fuels
            if fuel.use in ("fuel", "both")
        ),
        start=Decimal("0"),
    )

    process = calculation_input.process
    process_kg_co2 = Decimal("0")
    if process is not None:
        output_t = calculation_input.actual_output_t
        gwp_set = calculation_input.gwp_set

        process_co2 = units.tonnes_to_kg(process.co2_process_t_per_year) / output_t
        flare = units.tonnes_to_kg(process.flare_t_per_year) / output_t
        fugitive_ch4 = (
            units.tonnes_to_kg(process.fugitive_ch4_t_per_year) * GWP_CH4[gwp_set] / output_t
        )
        n2o = units.tonnes_to_kg(process.n2o_t_per_year) * GWP_N2O[gwp_set] / output_t
        captured = units.tonnes_to_kg(process.captured_co2_t_per_year) / output_t

        process_kg_co2 = process_co2 + flare + fugitive_ch4 + n2o - captured

    if not calculation_input.processes:
        process_kg_co2 += feedstock_co2(calculation_input, calculation_input.route_id)

    total = fuel_emissions + process_kg_co2
    return Scope1Result(
        total_kg_co2_per_unit=total,
        fuel_combustion_kg_co2_per_unit=fuel_emissions,
        process_kg_co2_per_unit=process_kg_co2,
    )
