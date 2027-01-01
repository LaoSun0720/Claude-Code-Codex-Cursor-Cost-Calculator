#!/usr/bin/env python3
"""Unit tests for cost_calc.py and scripts/sync_prices.py."""
import json
import unittest
from pathlib import Path
from cost_calc import compute_monthly
from scripts.sync_prices import extract_live_prices


class TestCostCalc(unittest.TestCase):
    def test_sonnet_break_even(self):
        res = compute_monthly(
            "claude-sonnet-4.6", 2.0, 0.3, cache_hit_ratio=0.5, days=20,
            fx_rate=7.2, relay_mult=0.3, relay_fx=7.2,
            subscriptions=[{"label": "Claude Pro", "minCny": 140.0}],
        )
        # daily USD = 1.0*3 + 1.0*0.3 + 0.3*15 = 7.8; monthly = 156 USD -> 1123.2 CNY
        self.assertAlmostEqual(res["monthlyUsd"], 156.0, places=2)
        self.assertAlmostEqual(res["officialCny"], 1123.2, places=2)
        self.assertAlmostEqual(res["relayCny"], 336.96, places=2)
        self.assertEqual(res["cheapest"]["name"], "Claude Pro")
        self.assertEqual(res["breakEvenSub"], "Claude Pro")

    def test_cache_discount_lowers_cost(self):
        no_cache = compute_monthly("gpt-5.2-codex", 4.0, 0.2, cache_hit_ratio=0.0, days=20)
        hi_cache = compute_monthly("gpt-5.2-codex", 4.0, 0.2, cache_hit_ratio=0.8, days=20)
        self.assertLess(hi_cache["officialCny"], no_cache["officialCny"])

    def test_sync_extracts_live_prices(self):
        sample_p = Path(__file__).resolve().parent.parent.parent / "sample_latest.json"
        if not sample_p.is_file():
            self.skipTest("sample_latest.json not present")
        snap = json.loads(sample_p.read_text(encoding="utf-8"))
        out = extract_live_prices(snap)
        self.assertGreaterEqual(len(out["items"]), 5)
        self.assertTrue(all(x["minCny"] > 0 for x in out["items"]))


if __name__ == "__main__":
    unittest.main()
