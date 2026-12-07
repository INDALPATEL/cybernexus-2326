"""Run end-to-end checks against a running CYBERNEXUS instance.

python src/personal/test_personal.py http://localhost:3000/
Requires Python Playwright and Chromium.
"""
import json
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(base):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path="/usr/lib/chromium/chromium", args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1200, "height": 900}, reduced_motion="reduce")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_default_timeout(6000)
        def visit(name):
            page.goto(base + "#/" + name)
            page.locator(".personal h1").wait_for()
        def button(name):
            return page.get_by_role("button", name=name, exact=True)
        def field(name):
            return page.get_by_label(name, exact=True)
        visit("dashboard")
        expect(page.get_by_role("heading", name="Command center")).to_be_visible()
        expect(page.get_by_text("0 XP earned", exact=False)).to_be_visible()
        button("Customize avatar").click()
        field("Call sign").fill("Test operator")
        button("Violet").click()
        field("Study objective").fill("Review name resolution")
        button("Add objective").click()
        page.get_by_role("checkbox", name="Review name resolution").check()
        page.reload()
        expect(page.get_by_role("heading", name="Test operator")).to_be_visible()
        expect(page.get_by_role("checkbox", name="Review name resolution")).to_be_checked()
        page.on("dialog", lambda dialog: dialog.accept())
        page.locator(".plist").get_by_role("button", name="Remove", exact=True).click()
        expect(page.get_by_text("No objectives scheduled for this view.")).to_be_visible()

        visit("settings")
        page.get_by_role("button",name=re.compile("^LITE")).click()
        page.get_by_role("switch", name=re.compile("Larger text")).check()
        page.reload()
        expect(page.get_by_role("button",name=re.compile("^LITE"))).to_have_attribute("aria-pressed","true")
        expect(page.get_by_role("switch",name=re.compile("Larger text"))).to_be_checked()

        visit("portfolio")
        button("Edit local portfolio").click()
        field("Display name").fill("Test operator")
        field("Professional introduction").fill("Practices evidence-based triage.")
        field("GitHub profile URL").fill("javascript:alert(1)")
        button("Save profile").click()
        expect(page.get_by_role("status")).to_have_text(re.compile("valid HTTPS"))
        field("GitHub profile URL").fill("https://example.org/portfolio")
        button("Save profile").click()
        field("Project name").fill("Synthetic investigation")
        field("Project details").fill("Correlated timestamps across synthetic evidence.")
        page.get_by_label("Category",exact=True).select_option("Case study")
        button("Save project").click()
        button("Close editor").click()
        button("Recruiter mode").click()
        button("Case study").click()
        button("View details →").click()
        expect(page.get_by_role("heading",name="Synthetic investigation")).to_be_visible()
        page.emulate_media(media="print")
        expect(page.locator(".pprint")).to_be_visible()
        expect(button("Edit local portfolio")).not_to_be_visible()
        page.emulate_media(media="screen")

        visit("reports")
        field("Report title").fill("Synthetic triage")
        field("Evidence").fill("Entry 12 recorded a denied sign-in.")
        field("Severity").select_option("Low")
        field("CVSS score").fill("2.1")
        button("Preview").click()
        expect(page.get_by_role("heading", name="Synthetic triage")).to_be_visible()
        expect(page.get_by_text("Entry 12 recorded a denied sign-in.",exact=True)).to_be_visible()
        for action,suffix in [("Export JSON","json"),("Export Markdown","md")]:
            with page.expect_download() as d:
                button(action).click()
            download=d.value
            assert download.suggested_filename.endswith("."+suffix)
            raw=Path(download.path()).read_text()
            assert "Entry 12 recorded a denied sign-in." in raw
            if suffix=="json":
                assert json.loads(raw)["report"]["cvss"]=="2.1"
        page.reload()
        expect(field("Report title")).to_have_value("Synthetic triage")
        page.emulate_media(media="print")
        expect(page.locator(".pprint")).to_be_visible()
        expect(field("Report title")).not_to_be_visible()
        page.emulate_media(media="screen")
        page.set_viewport_size({"width":360,"height":740})
        for route in ["dashboard","settings","portfolio","reports"]:
            visit(route)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), route
        assert not errors, errors
        browser.close()
        print("Passed dashboard, settings, portfolio, report, exports, print, persistence, and 360 px layout checks.")


if __name__ == "__main__":
    check(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3000/")
