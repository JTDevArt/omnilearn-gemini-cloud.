# Optional reproduction using an existing local Python Playwright + Chromium installation.
# No package installation or production network access required.
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os
html=Path(__file__).with_name("index.html").read_text()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox"])
    page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    errors=[];requests=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:requests.append(r.url) if r.url.startswith(("http://","https://")) else None)
    page.set_content(html,wait_until="domcontentloaded")
    n=0
    for w in [320,390,768,1024,1440,1920]:
        page.set_viewport_size({"width":w,"height":900})
        cases=page.evaluate("""()=>{let out=[];for(const a of ['folio','atlas','studio']){document.querySelector('button[data-art='+a+']').click();for(const t of ['dark','light']){if(document.documentElement.dataset.theme!==t)document.querySelector('#theme').click();for(const v of ['landing','home','dash']){document.querySelector('button[data-view='+v+']').click();out.push(!document.getElementById(v).hidden&&document.documentElement.scrollWidth<=innerWidth+1)}}}return out}""")
        assert all(cases),w
        n+=len(cases)
    page.close()
    page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="no-preference")
    page.set_default_timeout(4000)
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:requests.append(r.url) if r.url.startswith(("http://","https://")) else None)
    page.set_content(html,wait_until="domcontentloaded")
    page.locator("#next").click();expect(page.locator("#pageNo")).to_have_text("02 / 03")
    page.wait_for_function("document.querySelector('#scene').getAnimations().length>0")
    page.locator("#prev").click();expect(page.locator("#pageNo")).to_have_text("01 / 03")
    page.emulate_media(reduced_motion="reduce");page.wait_for_function("document.getAnimations().length===0")
    page.locator("#next").click();page.locator("#next").click();expect(page.locator("#next")).to_be_disabled()
    page.locator("#prev").click();page.locator("#prev").click();expect(page.locator("#prev")).to_be_disabled()
    page.locator("[data-open-home]").first.click();expect(page.locator("#question")).to_be_focused()
    page.locator("#attach").click();expect(page.locator("#attached")).to_be_visible()
    page.locator("#question").fill("Apa itu klorofil?")
    page.locator("#composer button[type=submit]").click();expect(page.locator("#userQuestion")).to_have_text("Apa itu klorofil?")
    expect(page.locator("#question")).to_be_focused();expect(page.locator("#attached")).to_be_visible()
    page.locator("#lesson").click();expect(page.locator("#lessonDraft")).to_be_visible()
    page.locator("button[data-view=dash]").click();page.locator("#review").click();expect(page.locator("#due")).to_have_text("7")
    page.locator("#period").click();expect(page.locator("#chart span")).to_have_count(14)
    page.locator("#start").click();expect(page.locator("#start")).to_have_text("Jeda")
    page.wait_for_function("document.getElementById('time').textContent!=='25:00'")
    page.locator("#start").click();expect(page.locator("#start")).to_have_text("Lanjut")
    page.locator("#reset").click();expect(page.locator("#time")).to_have_text("25:00")
    assert not errors,errors
    assert not requests,requests
    print(f"{n} layout checks + focused interactions passed; Chromium {b.version}")
    b.close()
