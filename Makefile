.PHONY: test e2e audit live serve og

test:
	node --test tests/

e2e:
	python3 scripts/e2e_check.py --shots snapshots

audit:
	bash scripts/audit_local.sh

live:
	python3 scripts/live_check.py

serve:
	python3 scripts/static_server.py . 8080

og:
	python3 scripts/make_og.py
