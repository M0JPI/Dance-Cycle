#!/usr/bin/env python3
"""Tests Dance Cycle in headless Chrome. Exits with 1 if anything fails.

    pip install playwright        (and have Google Chrome installed, or run: playwright install chromium)
    python3 tests/test_app.py         prints only what fails, and the count
    python3 tests/test_app.py -v      prints every check
"""
import functools, http.server, shutil, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import TimeoutError, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
VERBOSE = '-v' in sys.argv[1:]
results = []
heading = ''


def check(name, ok, detail=''):
    global heading
    results.append(bool(ok))
    if ok and not VERBOSE:
        return
    if heading:
        print(heading)
        heading = ''
    print(('  ok    ' if ok else '  FAIL  ') + name + (f'  [{detail}]' if detail and not ok else ''), flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/'


# ---- helpers that read the page
PANES = """()=>{const s=Dance.state(),q=x=>document.querySelector(x);
 return [MOVES.find(m=>m.id===s.move).name===q('#about h2').textContent,
         q('#panel .thread')?.innerText===q('#about .thread')?.innerText]}"""
STATE = "(()=>{const s=Dance.state();return [s.theme,s.weave&&s.weave.join(),s.effort]})()"


def agree(g):
    """Movements follows the session a moment later, so allow it two seconds."""
    try:
        g.wait_for_function("()=>(" + PANES + ")().every(Boolean)", timeout=2000)
        return True
    except TimeoutError:
        return False


def tab(g, name):
    g.click(f'header [data-tab={name}]')


# ---- tests
def data(g):
    """The movements, their efforts and the 4x4 weave."""
    check('there are 342 movements, 102 of them sensual', g.evaluate("[MOVES.length,MOVES.filter(m=>m.sens).length].join()") == '342,102')
    lost = g.evaluate("(()=>{const k=new Set(MOVES.map(m=>m.id));return [...MOVES.filter(m=>!M[m.id]).map(m=>m.id),...[...GROUP,...ONFLOOR,...Object.keys(LABAN)].filter(i=>!k.has(i))]})()")
    check('every movement has a figure, and every list names real ones', not lost, lost)
    bad = g.evaluate("MOVES.filter(m=>M[m.id].t3&&M[m.id].f&&!M[m.id].f3).filter(m=>{for(let i=0;i<24;i++)for(const J of people(M[m.id],i/24))for(const k of['a','b','l','r','spine'])if(J[k].flat().some(v=>!Number.isFinite(v)))return true}).map(m=>m.id)")
    check('every figure that turns has a whole pose all the way round', not bad, bad)
    check('every movement has its own name', g.evaluate("new Set(MOVES.map(m=>m.name)).size===MOVES.length"))
    check('every movement has one home pair', g.evaluate("MOVES.every(m=>HOME[m.id])&&Object.keys(HOME).length===MOVES.length"))
    check('every dance and yoga movement has a Laban effort',
          g.evaluate("MOVES.every(m=>LABAN[m.id]||['massage','self'].includes(m.set))"))
    gaps = g.evaluate("WAYS.flatMap((_,w)=>HUNGERS.flatMap((_,h)=>[0,1,2,3].filter(p=>!weaveList(p,w,h).length).map(p=>[w,h,p])))")
    check('every 4x4 pair has a movement in every phase', not gaps, gaps)
    gaps = g.evaluate("RES.flatMap((_,r)=>[0,1,2,3].filter(p=>MOVES.filter(m=>m.phase===p&&serves(m,r)&&!GROUP.has(m.id)).length<3).map(p=>[r,p]))")
    check('every resource has three movements in every phase', not gaps, gaps)


def sessions(g):
    """Thousands of guided sessions, checked against the rules."""
    rules = """const bad={},add=k=>bad[k]=(bad[k]||0)+1;let n=0;
     const look=(q,o)=>{n++;if(q.at(-1).id!=='corpse')add('no rest at the end');
      q.forEach((s,i)=>{const set=MOVES.find(m=>m.id===s.id).set;
       if([1,2].includes(s.ph)&&ONFLOOR.has(s.id))add('floor movement in the middle');
       if(!o.group&&GROUP.has(s.id))add('needs others');
       if(['hist','massage','self'].includes(set))add('from a set kept out');
       if(i&&q[i-1].id===s.id)add('same movement twice running');
       if(i&&Math.abs(q[i-1].b-s.a)>1e-9)add('gap in the time')})};
     const run=o=>{const q=Dance.session({mode:'guided',cycles:1,sens:0,group:false,min:30,theme:null,weave:false,plan:{dance:null,massage:null},...o});look(q,o);return q};"""
    r = g.evaluate("()=>{" + rules + """
     for(const group of[false,true])for(const min of[10,20,30,45,60])for(const cycles of[1,2,3])for(const theme of[null,0,3,7,9])for(const sens of[0,1,2])for(let k=1;k<6;k++)run({group,min,cycles,theme,sens,seed:k*911});
     return {n,bad}}""")
    check(f"{r['n']} sessions with a resource or none", not r['bad'], r['bad'])
    r = g.evaluate("()=>{" + rules + """
     for(let w=0;w<4;w++)for(let h=0;h<4;h++)for(const sens of[0,1,2])for(const group of[false,true])for(const min of[15,30,60])for(let k=1;k<6;k++){
      const q=run({weave:true,way:w,hunger:h,sens,group,min,seed:k*911});
      for(let p=0;p<4;p++){const l=q.filter(s=>s.ph===p),home=l.filter(s=>HOME[s.id][0]===w&&HOME[s.id][1]===h);
       if(home.length&&home[0]!==l[0]&&!(home.length===1&&home[0].id==='corpse'))add('phase does not open on the pair');
       if(HOME[l[0].id][0]!==w)add('phase opens on another dimension')}}
     return {n,bad}}""")
    check(f"{r['n']} sessions with a 4x4 pair", not r['bad'], r['bad'])
    r = g.evaluate("()=>{" + rules + """
     for(const p of PLAYLISTS)for(const sens of[0,1,2])for(let k=1;k<15;k++){
      const q=run({theme:k%10,sens,seed:k*911,plan:{dance:p.name,massage:null}}),at=q.map(s=>s.a*p.total);
      p.start.forEach((s,i)=>{const j=at.findIndex(a=>Math.abs(a-s)<.01);if(j<0)add('song without a movement at its start');else if(q[j].ph!==p.songs[i][4][0][1])add('song in the wrong phase')})}
     return {n,bad}}""")
    check(f"{r['n']} sessions with a playlist", not r['bad'], r['bad'])


def opening(g):
    """What the app opens on."""
    s = g.evaluate("(()=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('dance-cycle:state'))})()")
    want = {'mode': 'guided', 'min': 30, 'cycles': 1, 'theme': 0, 'sens': 0}
    check('opens on a plain guided half hour', all(s[k] == v for k, v in want.items()) and not s['group'] and not s['weave'],
          {k: s[k] for k in [*want, 'group', 'weave']})
    check('fits a narrow phone', g.evaluate("document.documentElement.scrollWidth<=innerWidth"))


def in_step(g):
    """Dance and Movements show the same movement and the same theme, for all 16 pairs."""
    bad = []
    for i in range(16):
        g.evaluate("i=>{Dance.session({min:30,sens:0,group:false,seed:7});Dance.setWeave(i>>2,i&3);App.tab('dance')}", i)
        g.click('#restart')
        tab(g, 'moves')
        for step in range(19):
            if not agree(g):
                bad.append((i, step))
            if step < 18:
                g.click('#snext')
        tab(g, 'dance')
    check('Dance and Movements agree through a session of every pair', not bad, bad[:5])
    g.click('#restart')
    tab(g, 'moves')
    title = lambda: g.evaluate("document.querySelector('#about h2').textContent")
    agree(g)
    there = [title()]
    for _ in range(6):
        g.click('#snext')
        agree(g)
        there.append(title())
    back = [title()]
    for _ in range(6):
        g.click('#sprev')
        agree(g)
        back.append(title())
    check('back goes the same way as next', back == there[::-1], (there, back))
    tab(g, 'dance')


def lists(g):
    """Movements to try, and going round."""
    g.evaluate("Dance.session({sens:1})")
    g.click('#menu'); g.click('[data-set="mode:dance"]'); g.click('#sheetClose')
    bad = []
    for r in range(10):
        g.evaluate("r=>Dance.setTheme(r)", r)
        for p in range(4):
            g.keyboard.press(str(p + 1))
            a = g.evaluate("[...document.querySelectorAll('#panel .grid [data-move]')].map(b=>b.dataset.move)")
            tab(g, 'moves')
            b = g.evaluate("p=>{const l=document.querySelectorAll('#list .grid')[p];return l?[...l.querySelectorAll('[data-id]')].map(b=>b.dataset.id):[]}", p)
            tab(g, 'dance')
            if a != b or len(a) < 3:
                bad.append((r, p, len(a), len(b)))
    check('Movements to try matches the Movements tab for all 40 pairings', not bad, bad[:5])
    tab(g, 'moves')
    for name in ('all', 'yoga'):
        bad = []
        for i in range(16):
            g.evaluate("i=>Dance.setWeave(i>>2,i&3)", i)
            g.click(f'#sets [data-set={name}]')
            n = int(g.inner_text('#about .src').split(' of ')[1])
            first = g.inner_text('#about h2')
            for _ in range(n):
                g.click('#mnext')
            if g.inner_text('#about h2') != first:
                bad.append(i)
            g.click('#sets [data-set=all]')
        check(f'next goes round every pair and back to the start ({name})', not bad, bad)
    here = "[...document.querySelectorAll('#list [data-id]')].map(b=>b.dataset.id)"
    for theme in range(10):
        g.evaluate("r=>Dance.setTheme(r)", theme)
        sets = g.evaluate(here + ".map(i=>MOVES.find(m=>m.id===i).set)")
        if sets.count('massage') != 40 or sets.count('self') != 5 or (sets.count('hist') != g.evaluate("r=>MOVES.filter(m=>m.set==='hist'&&serves(m,r)).length", theme)):
            bad.append(theme)
    check('with a resource, All ends with its Germany movements and massage', not bad, bad)
    heads = "[...document.querySelectorAll('#list h3')].map(h=>h.textContent).slice(-2).join()"
    order = [g.evaluate(heads)]
    g.evaluate("Dance.setTheme(null)")
    order.append(g.evaluate(heads))
    check('massage on your own comes before massage with a partner', order == ['Massage on your own,Massage with a partner'] * 2, order)
    g.click('#sets [data-set=massage]')
    order = g.evaluate(heads)
    check('and in the Massage tab', order == 'On your own,With a partner', order)
    g.click('#sets [data-set=all]')
    seen = []
    for p in range(4):
        g.click(f'#mphases [data-ph="{p}"]')
        seen += g.evaluate(here)
    check('with no theme, All shows every movement once, over the four phases', len(seen) == len(set(seen)) == g.evaluate("MOVES.length"), len(seen))
    g.evaluate("Dance.setTheme(0)")
    tab(g, 'dance')
    g.click('#menu'); g.click('[data-set="mode:guided"]'); g.click('#sheetClose')


def chance(g):
    """Let chance choose."""
    names = {k: v[0] for k, v in g.evaluate("EFFORT").items()}
    g.click('.thread'); g.click('#sheet [data-kind=pair]')
    old, efforts, kinds, bad = g.evaluate(STATE), set(), [0, 0], []
    for _ in range(100):
        g.click('#sheet [data-do=chance]')
        new = g.evaluate(STATE)
        pair = bool(new[1])
        kinds[pair] += 1
        efforts.add(new[2])
        if not new[2] or new[2] == old[2] or new[:2] == old[:2]:
            bad.append((old, new))
        elif 'Try it with ' + names[new[2]] not in g.inner_text('#sheet .card' if pair else '#sheet [data-do=theme]'):
            bad.append(('not shown', new))
        old = new
        if not pair:
            g.click('#sheet [data-do=theme]'); g.click('#sheet [data-kind=pair]')
    check('chance always gives a new theme and a new effort, and shows them', not bad, bad[:3])
    check('chance reaches pairs, resources and all eight efforts', min(kinds) > 10 and len(efforts) == 8, (kinds, efforts))
    g.click(f'#sheet [data-eff={old[2]}]')
    check('a second tap lets the effort go', g.evaluate(STATE)[2] is None)
    g.click('#sheetClose')


def songs(g):
    """With a playlist, the song, the clock and the phase move together."""
    g.evaluate("Dance.setTheme(0)")
    for plan in g.evaluate("PLAYLISTS.filter(p=>p.theme).map(p=>p.name)"):
        play_through(g, plan)


def play_through(g, name):
    plan = g.evaluate("(n=>{const p=PLAYLISTS.find(p=>p.name===n);return{name:p.name,theme:p.theme,sens:p.sens||0,songs:p.songs.map((s,i)=>[s[0],Math.floor(p.start[i]/60),PHASES[s[4][0][1]].name])}})", name)
    g.click('#lists'); row = f'[data-plan="{plan["name"]}"]'; says = g.inner_text(row + ' .use'); g.click(row); g.click('#play')
    want = ['', ' · sensual movements mixed in', ' · more sensual movements'][plan['sens']]
    check(f"choosing {plan['name']} uses the settings its button names", g.evaluate("[RES[Dance.state().theme]?.name,JSON.parse(localStorage['dance-cycle:state']).sens]") == [plan['theme'], plan['sens']] and says.replace(' · two cycles', '') == f"Theme: {plan['theme']}{want}", says)
    bad = []
    for title, minute, phase in plan['songs'][1:]:
        g.click('#next')
        g.wait_for_timeout(60)
        if not (title in g.inner_text('#foot') and g.inner_text('.now .src').split(' · ')[0] == phase and g.inner_text('#mapR').startswith(f'{minute} of')):
            bad.append((title, g.inner_text('#foot')))
    check(f"song, clock and phase agree through {plan['name']}", not bad, bad[:3])


def full_screen(g):
    """Full screen, and hiding the buttons where a page can't have it."""
    look = lambda: g.evaluate("[!!document.fullscreenElement,document.querySelector('header').offsetHeight>0,document.body.dataset.size,!document.getElementById('fsExit').hidden]")
    before = look()
    g.click('#full'); g.wait_for_timeout(500)
    check('the top buttons go and the wheel is large', look() == [True, False, '0', False], look())
    for press, button in (('', '#fsMenu'), ('m', '#mvMenu')):
        if press:
            g.keyboard.press(press); g.wait_for_timeout(300)
        g.click(button)
        check(f'Settings opens in full screen ({button})', g.inner_text('#sheet h2') == 'Settings')
        g.click('#sheetClose')
    g.keyboard.press('m')
    g.click('#fsMenu'); g.click('#sheet [data-do=full]'); g.wait_for_timeout(500)
    check('leaving from Settings brings back the buttons and the size', look() == before, (before, look()))
    g.keyboard.press('f'); g.wait_for_timeout(500)
    g.reload(); g.wait_for_timeout(700)
    check('closing while full screen keeps the size chosen before', look()[2] == before[2], look())
    for how, js in (('refused', "()=>Promise.reject(new Error('no'))"), ('missing', 'undefined')):
        g.evaluate(f"Element.prototype.requestFullscreen={js};Element.prototype.webkitRequestFullscreen=undefined")
        if g.evaluate("!!document.fullscreenElement"):
            g.evaluate("document.exitFullscreen()"); g.wait_for_timeout(500)
        g.click('#full'); g.wait_for_timeout(300)
        check(f'where full screen is {how}, the buttons hide and there is a way back', look() == [False, False, '0', True], look())
        g.click('#fsExit'); g.wait_for_timeout(300)
        check(f'and the way back works ({how})', look() == before, look())


def short_window(g):
    """A short window, such as a phone's split screen beside a video."""
    # a long name takes two lines, which is the hardest case
    seen = """(()=>{document.querySelector('.now h2').textContent='Reclining Vishnu, at ease';const b=document.getElementById('live').getBoundingClientRect(),c=document.querySelector('.ctl').getBoundingClientRect(),h=document.querySelector('.now h2').getBoundingClientRect();
        return [b.height>60,b.top>=0&&b.bottom<=c.top,h.bottom<=c.top+1,c.bottom<=innerHeight+1,document.documentElement.scrollWidth<=innerWidth]})()"""
    for w, h in ((360, 520), (360, 420), (360, 350), (400, 300), (360, 250), (480, 400)):
        g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(300)
        r = g.evaluate(seen)
        check(f'the figure, its name and the buttons all show at {w} by {h}', all(r), r)
    g.set_viewport_size({'width': 360, 'height': 350}); g.click('#lists'); g.click('[data-plan="Ground"]'); g.wait_for_timeout(400)
    r = g.evaluate(seen)
    check('and with a playlist on', all(r), r)
    g.click('#lists'); g.click('[data-plan=""]')
    box = g.locator('#wheel').bounding_box()
    g.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2 + box['width'] * .32); g.wait_for_timeout(200)
    check('the small dial still changes the phase', g.evaluate("Dance.state().phase") == 2)
    g.set_viewport_size({'width': 360, 'height': 780}); g.wait_for_timeout(300)
    check('a tall window has the whole wheel again', not g.evaluate("document.body.classList.contains('short')"))


def wide_window(g):
    """Chromebooks and big screens."""
    seen = """(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),w=r('#wheel'),f=r('#live'),l=r('#panel .lead'),c=r('.ctl'),m=r('#map'),t=document.querySelector('#panel .thread');
        return {full:r('.app').width>innerWidth-20,row:w.right<=f.left+1&&f.right<=l.left,big:f.height>innerHeight*.35,name:r('.now h2').bottom<=c.top,bar:c.bottom<=innerHeight&&m.bottom<=innerHeight&&m.left>=c.right-1,box:t.scrollHeight<=t.clientHeight+1,fits:document.documentElement.scrollWidth<=innerWidth}})()"""
    for w, h in ((1120, 600), (1366, 650), (1536, 740), (1920, 960), (2420, 1300)):
        g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(400)
        r = g.evaluate(seen)
        check(f'wheel, figure and words fill the window side by side at {w} by {h}', all(r.values()), r)
    tab(g, 'moves'); g.wait_for_timeout(200)
    check('Movements fills it too', g.evaluate("document.getElementById('moves').getBoundingClientRect().width>innerWidth-20&&document.documentElement.scrollWidth<=innerWidth"))


def sensual(g):
    """Sensual movements say so, in both tabs, and the others don't."""
    bad, seen = [], set()
    for level in (0, 2):
        g.evaluate("s=>{Dance.session({sens:s,seed:7});Dance.redraw()}", level)
        g.click('#restart')
        for _ in range(12):
            g.click('#next'); g.wait_for_timeout(30)
            sens = g.evaluate("!!MOVES.find(m=>m.id===Dance.state().move).sens")
            seen.add(sens)
            if g.inner_text('.now .src').endswith(' · Sensual') != sens:
                bad.append(g.inner_text('.now h2'))
    check('in Dance', not bad and seen == {True, False}, (bad, seen))
    g.evaluate("Library.open('prowl')")
    check('in Movements', g.inner_text('#about .src').startswith('Enter · Sensual · Spatial Awareness and Ground'), g.inner_text('#about .src'))
    g.evaluate("Library.open('mountain')")
    check('but not on a plain one', 'Sensual' not in g.inner_text('#about .src'))


def pictures(g):
    """The small pictures, when the browser clears its graphics memory."""
    blank = """()=>[...document.querySelectorAll('#panel .grid canvas')].map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return !d.some((v,i)=>i%4===3&&v)}).filter(Boolean).length"""
    n = g.locator('#panel .grid canvas').count()
    check('they show', n > 2 and g.evaluate(blank) == 0)
    check('they are kept out of graphics memory', g.evaluate("[...document.querySelectorAll('#panel .grid canvas')].every(c=>c.getContext('2d').getContextAttributes().willReadFrequently)"))
    g.evaluate("for(const c of document.querySelectorAll('#panel .grid canvas')){c.width=c.width;c.dispatchEvent(new Event('contextlost'));c.dispatchEvent(new Event('contextrestored'))}")
    g.wait_for_timeout(300)
    check('they come back if they are cleared', g.evaluate(blank) == 0)


def power(g):
    """How often it draws, and Read aloud behind another window."""
    g.evaluate("""()=>{window.n=0;const c=CanvasRenderingContext2D.prototype,f=c.clearRect;c.clearRect=function(...a){if(this.canvas.id==='cv')window.n++;return f.apply(this,a)}}""")
    rate = lambda: (g.evaluate("window.n=0"), g.wait_for_timeout(2000), g.evaluate("window.n/2"))[2]
    paused = rate()
    g.click('#play')
    running = rate()
    check('about 30 frames a second, and fewer while paused', paused <= 21 and running <= 31 and running > 5, (paused, running))
    g.evaluate("""()=>{window.said=[];speechSynthesis.speak=u=>said.push(u.text);window.jump=0;const now=Date.now.bind(Date);Date.now=()=>now()+jump;
        window.hide=h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}}""")
    g.click('#panel [data-do=voice]'); g.wait_for_timeout(200)
    g.evaluate("hide(true);said.length=0;jump+=75e3"); g.wait_for_timeout(1600)
    said = g.evaluate("said")
    check('covered, it says the next movement, once', len(said) == 1, said)
    g.evaluate("hide(false)"); g.wait_for_timeout(400)
    check('uncovered, it does not say it again', len(g.evaluate("said")) == 1)
    g.click('#play'); g.evaluate("said.length=0;hide(true);jump+=75e3"); g.wait_for_timeout(1300)
    check('covered while paused, it keeps quiet', not g.evaluate("said"))


def installed(g):
    """The installed app: no full screen button at the top, and one in Settings."""
    check('in a browser, the button is at the top and not in Settings',
          g.is_visible('#full') and (g.click('#menu') or g.locator('#sheet [data-do=full]').count() == 0))
    g.add_init_script("""const real=matchMedia.bind(window);window.matchMedia=q=>q.includes('standalone')?{matches:!document.fullscreenElement,addEventListener(){}}:real(q)""")
    g.reload(); g.wait_for_timeout(700)
    check('installed, the button at the top is gone', not g.is_visible('#full') and g.is_visible('#menu'))
    g.click('#menu'); g.click('#sheet [data-do=full]'); g.wait_for_timeout(500)
    check('Settings still has full screen', g.evaluate("!!document.fullscreenElement&&!document.getElementById('sheet').open") and not g.is_visible('#menu'))
    g.evaluate("document.exitFullscreen()"); g.wait_for_timeout(500)
    check('leaving it does not bring the button back', g.is_visible('#menu') and not g.is_visible('#full'))


def offline(c, g, url):
    """The installed app."""
    r = subprocess.run([sys.executable, str(ROOT / 'build/build.py'), '--check'], capture_output=True, text=True)
    check('sw.js is up to date', r.returncode == 0, r.stdout.strip())
    broken = g.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>Promise.all(m.icons.map(i=>fetch(i.src).then(r=>r.ok?0:i.src)))).then(a=>a.filter(Boolean))")
    check('the icons are all there', not broken, broken)
    # without the folder's name in it, computers take every app on this address for the same one
    check('its identity is its own', g.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>m.id==='/Dance-Cycle/')"))
    problems = c.new_cdp_session(g).send('Page.getInstallabilityErrors')['installabilityErrors']
    # Chrome says 'in-incognito' of every test window
    problems = [p['errorId'] for p in problems if p['errorId'] != 'in-incognito']
    check('Chrome can install it', not problems, problems)
    g.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    g.wait_for_timeout(1000)
    c.set_offline(True)
    g.goto(url)
    g.wait_for_timeout(600)
    check('it opens with no connection', bool(g.inner_text('.now h2')))
    c.set_offline(False)


def main():
    global heading
    url = serve()
    chrome = shutil.which('google-chrome') or shutil.which('google-chrome-stable')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        for test in (data, opening, sessions, in_step, lists, chance, songs, full_screen, short_window, wide_window, sensual, pictures, power, installed, offline):
            heading = test.__doc__
            c = b.new_context(viewport={'width': 360, 'height': 780}, locale='en-GB')
            g = c.new_page()
            g.set_default_timeout(10000)
            errors = []
            g.on('pageerror', lambda e: errors.append(str(e)))
            try:
                g.goto(url)
                g.wait_for_timeout(700)
                test(c, g, url) if test is offline else test(g)
            except Exception as e:
                check('ran to the end', False, str(e)[:400])
            check('no errors on the page', not errors, errors[:3])
            c.close()
        b.close()
    print(f'{sum(results)} of {len(results)} checks passed.')
    return 0 if all(results) else 1


if __name__ == '__main__':
    sys.exit(main())
