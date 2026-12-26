"""Run the real guide at a project subpath without contacting source websites."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "consolechronicle")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/consolechronicle/"
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
                for width in (1280, 390, 320, 768):
                    page = browser.new_page(viewport={"width": width, "height": 900})
                    errors, requests = [], []
                    page.on("pageerror", lambda e: errors.append(str(e)))
                    page.on("request", lambda r: requests.append(r.url))
                    page.route("**/assets/tool-metrics.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=""))
                    page.goto(url)
                    page.wait_for_selector("#verdict")
                    assert page.locator("#verdict").inner_text() == "Direct cable"
                    assert "Digital AV Out" in page.inner_text("#route") and "stereo" in page.inner_text("#route")
                    assert page.locator("#pins i").count() == 5
                    assert page.locator('#sources a[href*="csassets.nintendo.com"]').count() >= 1
                    assert page.locator("#bench-link").get_attribute("href").endswith("&output=component&target=hdmi")
                    assert page.locator("#search").bounding_box()["y"] < 820
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    page.screenshot(path=str(screenshots / f"connection-{width}.png"), full_page=True)
                    page.fill("#search", "DOL-101")
                    assert page.locator("#empty").is_visible()
                    page.select_option("#model", "gc-us-101")
                    assert page.inner_text("#verdict") == "No direct cable"
                    assert "composite" in page.inner_text("#route")
                    page.select_option("#display", "composite")
                    assert page.inner_text("#verdict") == "Direct cable"
                    assert page.locator("#bench-link").get_attribute("href").endswith("&output=composite&target=hdmi")
                    link = page.locator("#bookmark").get_attribute("href")
                    assert link.startswith("#model=gc-us-101&display=composite&compare=")
                    page.goto(url+link)
                    page.reload()
                    page.wait_for_selector("#verdict")
                    assert page.input_value("#model") == "gc-us-101"
                    assert page.input_value("#display") == "composite"
                    assert page.input_value("#search") == ""
                    page.fill("#search", '<img src=x onerror="alert(1)">')
                    assert page.is_hidden("#result") and page.is_hidden("#matrix")
                    assert page.locator("img").count() == 0
                    page.click("#reset")
                    page.fill("#search", "NUS001")
                    page.select_option("#region", "eu")
                    page.select_option("#display", "svideo")
                    assert page.inner_text("#verdict") == "Check revision"
                    page.select_option("#compare", "n64-us")
                    page.locator("#swap").press("Enter")
                    assert page.inner_text("#verdict") == "Direct cable"
                    assert page.input_value("#compare") == "n64-eu"
                    page.locator('[data-signal="rgb"]').press("Enter")
                    assert page.inner_text("#verdict") == "No direct cable"
                    if width < 510:
                        page.select_option("#quick", label="Wii mini on HDMI")
                    else:
                        page.get_by_role("button", name="Wii mini on HDMI").click()
                    assert page.input_value("#model") == "wii-201"
                    assert page.input_value("#display") == "hdmi"
                    assert "scaler" in page.inner_text("#route")
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                    page.goto(url+"#model=bad&display=constructor")
                    page.wait_for_selector("#warning")
                    assert page.input_value("#model") == "gc-us-001"
                    assert all(urlsplit(req).hostname == '127.0.0.1' and not urlsplit(req).query for req in requests)
                    assert page.evaluate("localStorage.length + sessionStorage.length") == 0
                    assert not errors, errors
                    page.close()
                browser.close()
            print("Browser checks passed for label search, market, input, evidence, comparisons, links, privacy and narrow layouts.")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
