"""Legacy entrypoint — tour catalogue seeding removed.

Veena World is form-only (`tour_requests`). There is no `tours` catalog table.

Usage (from backend/ with venv active):
  python -m scripts.seed
"""

from __future__ import annotations


def main() -> None:
    print(
        "No-op: tours catalog seeding was removed. "
        "Veena enquiries go to tour_requests via /tours form."
    )


if __name__ == "__main__":
    main()
