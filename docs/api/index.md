# API

FastAPI-приложение в `apps/api/app/`. Эндпоинты сгруппированы по
роутерам: `auth`, `companies`, `installations`, `calculations`,
`calculations/{id}/scenarios`, `reference`, `reports`. Полная
спецификация ниже сгенерирована из работающего приложения
(`scripts/export_openapi.py` → `docs/api/openapi.json`;
`packages/contracts` генерирует из того же файла TS-типы для
фронтенда).

## Обзор

| Группа | Эндпоинты | Аутентификация |
|---|---|---|
| Auth | `POST /auth/register`, `/login`, `/logout`, `/refresh`, `GET /auth/me` | нет (кроме `/me`) |
| Companies | `GET`/`PATCH /companies/me` | требуется |
| Installations | `GET`/`POST /installations`, `PATCH /installations/{id}` | требуется |
| Calculations | `GET`/`POST /calculations`, `GET`/`PATCH /calculations/{id}`, `POST .../calculate`, `POST .../finalize` | требуется, изоляция по компании |
| Scenarios | `GET`/`POST /calculations/{id}/scenarios` | требуется, изоляция по компании |
| Reference | `GET /reference/{products,routes,fuels,raw-materials,regions,transport-modes,waste-treatments,measures}` | нет (публичный справочник) |
| Reports | `GET /reports/{calculation_id}?report_type=pcf\|cbam\|scenario&report_format=pdf\|xlsx\|json` | требуется, изоляция по компании |

Подробности аутентификации и rate limiting — см.
[architecture/auth-security.md](../architecture/auth-security.md).

## Сырьё для производства аммиака

Пример обновления через `PATCH /calculations/{id}` для 1 т нефтяных
остатков на тонну аммиака при содержании углерода 84 %.

```json
{
  "product_id": "ammonia",
  "route_id": "ammonia__oil_residue_gasification",
  "raw_materials": [
    {
      "material_id": "oil_residue_feedstock",
      "quantity_t_per_unit": "1",
      "carbon_content_pct": "84"
    }
  ]
}
```

| `route_id` | `raw_materials[].material_id` |
|---|---|
| `ammonia__smr` | `natural_gas_feedstock` |
| `ammonia__coal_gasification` | `coal_feedstock` |
| `ammonia__oil_residue_gasification` | `oil_residue_feedstock` |

Для нефтяных остатков поле `carbon_content_pct` обязательно в каждой
строке. Допустимы значения от 0 до 100 включительно. Для риформинга и
газификации угля используются фиксированные массовые отношения.
Поле `ef_override_kg_co2_per_t` в строке сырья задаёт коэффициент его
производства для охвата 3. Оно не меняет долю углерода.

Если передан непустой массив `processes`, маршруты берутся из него.
Правила учёта годовых выбросов и коэффициентов отдельных маршрутов
описаны в [методике](../methodology/formulas.md).

## Интерактивная спецификация

<swagger-ui src="openapi.json"/>
