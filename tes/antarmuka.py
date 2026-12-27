"""Tes opsional. Memerlukan Playwright Python dan browser Chromium atau Firefox."""
import csv
import io
import sys
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

berkas = Path(__file__).resolve().parents[1] / 'index.html'
url = berkas.as_uri()
with sync_playwright() as pw:
    browser = pw.firefox.launch() if '--firefox' in sys.argv else pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.context.set_offline(True)
    page.goto(url)
    assert page.evaluate('Array.from(document.images).every(img => img.naturalWidth > 0)')
    page.evaluate('document.fonts.ready')
    def el(id):
        return page.locator('#' + id)
    def run(hits):
        el('run').click()
        page.wait_for_function("document.querySelector('#origin span').textContent === 'Uji lokal'", timeout=30000)
        assert el('count').inner_text().split()[0] == hits, el('count').inner_text()
    assert el('count').inner_text() == '14 kali'
    assert el('rows').locator('tr').count() == 13
    for w in (320,360,390,620,768,820,850,900,1080,1366,1600):
        page.set_viewport_size({'width':w,'height':850})
        page.wait_for_timeout(70)
        assert page.evaluate('document.body.scrollWidth <= innerWidth'),w
        assert page.evaluate("document.querySelector('.scroll').scrollWidth <= document.querySelector('.scroll').clientWidth"),w
    el('origin').click()
    assert el('info').is_visible()
    page.keyboard.press('Escape')
    el('matchTab').click()
    assert el('excerpt').locator('mark').text_content() == 'asthma'
    el('next').click()
    assert '2 dari 14' in el('hitStatus').inner_text()
    el('back').click()
    el('tableTab').click()
    page.locator('.chartbox').focus()
    page.keyboard.press('ArrowRight')
    assert '1 karakter' in el('tip').inner_text()
    page.keyboard.press('Escape')
    run('14')
    el('pattern').fill('Diabetes')
    run('9')
    el('source').select_option('sendiri')
    el('run').click()
    assert el('error').is_visible()
    el('custom').fill('aaaa')
    el('pattern').fill('aa')
    page.locator('input[value="rekursif"]').check()
    run('3')
    assert el('it').inner_text() == '—'
    el('matchTab').click()
    el('next').click()
    el('next').click()
    assert 'Indeks 2' in el('hitStatus').inner_text() and el('next').is_disabled()
    el('custom').fill('dEMam, tidak demam.')
    el('pattern').fill('Demam')
    page.locator('input[value="iteratif"]').check()
    run('2')
    assert el('re').inner_text() == '—'
    el('size').fill('0')
    el('run').click()
    assert el('error').is_visible()
    el('size').fill('1')
    run('0')
    el('pattern').fill('  ')
    el('run').click()
    assert el('error').is_visible()
    el('resetForm').click()
    assert el('pattern').input_value()=='Asthma'
    el('source').select_option('terburuk')
    run('0')
    assert '49.980' in el('rows').inner_text()
    el('source').select_option('terbaik')
    run('0')
    assert '9.996' in el('rows').inner_text()
    el('source').select_option('medis')
    el('size').fill('100000')
    el('run').click()
    assert el('size').input_value()=='100.000' and el('progress').is_visible()
    el('stop').click(timeout=1500)
    assert el('run').is_visible()
    el('size').fill('100000')
    run('111')
    el('size').fill('10.000')
    run('14')
    with page.expect_download() as save:
        el('download').click()
    data=list(csv.DictReader(io.StringIO(save.value.path().read_text(encoding='utf-8-sig'))))
    assert len(data)==13 and data[-1]['kemunculan']=='14'
    page.locator('nav a').nth(1).click()
    el('dt').fill('aaaa')
    el('dp').fill('aa')
    for _ in range(2): el('nextStep').click()
    assert 'sejauh ini 3' in el('explanation').inner_text()
    page.locator('nav a').nth(2).click()
    el('tentang').wait_for(state='visible', timeout=2000)
    page.locator('nav a').first.click()
    el('eksperimen').wait_for(state='visible', timeout=2000)
    assert not errors,errors
    print(browser.version, 'Semua pengujian antarmuka lulus.')
    browser.close()
