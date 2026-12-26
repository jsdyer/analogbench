"""Exercise Analog Bench at the published subpath with no network dependencies."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(page, url, width, screenshots):
    page.set_viewport_size({"width": width, "height": 850})
    page.goto(url)
    page.wait_for_selector("#tape-examples button",state="attached")
    item = lambda name: page.locator("#"+name)
    assert item("recording").bounding_box()["y"] < 650
    assert item("recording").input_value()=="hi8"
    assert item("player").input_value()=="trv280"
    assert item("verdict").inner_text()=="This player can’t read Hi8"
    assert item("tape-refs").locator('a[href*="00026519"]').count()==1
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=screenshots / f"playback-{width}.png", full_page=True)
    item("measure").click()
    item("first").fill("63")
    item("second").fill("95")
    assert "Hi8" in item("size-match").inner_text()
    assert item("recording").input_value()=="hi8"
    item("sizes").locator("summary").click()
    item("player").select_option("hi8")
    assert item("verdict").inner_text()=="The format matches"
    item("connect").click()
    item("output").select_option("composite")
    item("target").select_option("hdmi")
    assert item("route-title").inner_text()=="Use an active HDMI converter"
    assert item("diagram").locator("span").count()==3
    item("output").select_option("component")
    assert item("diagram").locator("span").count()==5
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=screenshots / f"connection-{width}.png", full_page=True)
    page.get_by_role("button",name="RF to CRT").click()
    assert "Tune the TV" in item("route-title").inner_text()
    page.get_by_role("button",name="DV to computer").click()
    assert "DV stream" in item("route-title").inner_text()
    item("tapes").click()
    assert item("player").input_value()=="hi8"
    page.get_by_role("button",name="VHS-C adapter").click()
    assert "adapter" in item("verdict").inner_text()
    item("alternatives").locator("button").click()
    assert item("output").input_value()=="unknown"
    item("output").select_option("svideo")
    assert "capture device" in item("route-title").inner_text()
    page.goto(url+"#mode=tapes&recording=hi8&player=trv280")
    item("alternatives").locator("button").click()
    assert item("player").input_value()=="hi8"
    page.goto(url+"#mode=connect&source=game&output=rf&target=hdmi")
    page.wait_for_selector("#wire-screen")
    assert "demodulator" in item("directions").inner_text()
    assert item("console-example").is_visible()
    item("console-example").click()
    page.wait_for_selector("#bench-link")
    assert page.locator("#model").input_value() == "wii-201"
    assert page.locator("#compare").input_value() == "wii-001"
    assert page.locator("link[rel=canonical]").get_attribute("href") == "https://coolcode.ca/analogbench/consolechronicle/"
    assert page.locator("body").get_attribute("data-tool-id") == "consolechronicle"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    item("bench-link").click()
    page.wait_for_selector("#wire-screen")
    assert item("output").input_value() == "composite"
    assert item("target").input_value() == "hdmi"
    assert item("route-title").inner_text() == "Use an active HDMI converter"
    page.goto(url+"#mode=tapes&recording=bad&player=constructor")
    page.wait_for_selector("#tape-screen")
    assert item("player").input_value()=="trv280"
    assert item("recording").input_value()=="hi8"
    page.locator('a[href="#sources"]').click()
    page.wait_for_selector("#reference-list a")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "analogbench")
        server = ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=temporary))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
                page=browser.new_page()
                page.set_default_timeout(5500)
                errors=[]
                page.on("pageerror",lambda error: errors.append(str(error)))
                page.route("**/assets/tool-metrics.js",lambda route: route.fulfill(status=200,body=""))
                for width in (1280,375,320,768):
                    verify(page,f"http://127.0.0.1:{server.server_port}/analogbench/",width,screenshots)
                assert not errors,errors
                browser.close()
            print("Analog Bench playback, connections, presets and deep links passed at four widths.")
        finally:
            server.shutdown()


if __name__=="__main__":
    main()
