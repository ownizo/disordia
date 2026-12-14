(function () {
  function logoSvg() {
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#0d9488"/>
      <ellipse cx="32" cy="32" rx="12" ry="28" fill="none" stroke="#5eead4" stroke-width="2"/>
      <path d="M6 32h52" fill="none" stroke="#5eead4" stroke-width="2"/>
      <circle cx="24" cy="26" r="3" fill="#fff"/>
      <circle cx="40" cy="26" r="3" fill="#fff"/>
      <path d="M24 40c4 5 12 5 16 0" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  function renderHeader(active) {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.innerHTML = `
      <div class="header-inner">
        <a class="logo" href="/">
          ${logoSvg()}
          <span>Disordia</span>
        </a>
        <nav class="nav">
          <a href="/" ${active === "home" ? 'style="color:var(--teal)"' : ""}>Home</a>
          <a href="/compare.html" ${active === "compare" ? 'style="color:var(--teal)"' : ""}>Compare</a>
          <a href="/blog/" ${active === "blog" ? 'style="color:var(--teal)"' : ""}>Blog</a>
          <a href="/about.html" ${active === "about" ? 'style="color:var(--teal)"' : ""}>About</a>
          <a class="btn-nav" href="/compare.html">Get Quotes →</a>
        </nav>
      </div>`;
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.innerHTML = `
      <div class="footer-inner">
        <div>
          <div class="footer-brand">Dis<span>ordia</span></div>
          <p style="max-width:320px;font-size:0.9rem;margin-top:0.5rem">
            A marketing platform that helps travellers compare travel insurance with humour and zero corporate poker face.
            We are not an insurer or broker.
          </p>
        </div>
        <div class="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><a href="/compare.html">Compare cover</a></li>
            <li><a href="/guides/">Guides people search</a></li>
            <li><a href="/blog/">Travel chaos blog</a></li>
            <li><a href="/about.html">Who we are</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Legal-ish</h4>
          <ul>
            <li><a href="/privacy.html">Privacy Policy</a></li>
            <li><a href="/terms.html">Terms & Conditions</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        © ${new Date().getFullYear()} Disordia · A marketing platform by Ownizo · Not an insurance intermediary.
        Quotes and policies (when available) are provided by regulated partners such as HelloSafe.
      </div>`;
  }

  function getPost(slug) {
    if (!window.DISORDIA_POSTS) return null;
    return window.DISORDIA_POSTS.find((p) => p.slug === slug) || null;
  }

  function postBody(slug) {
    return `
        <p>Travel is wonderful until it isn't. Then it becomes a story you tell at dinner parties for the next decade — preferably with insurance that actually answers the phone.</p>
        <p>At Disordia we refuse to pretend that comparing cover has to sound like a bank commercial. Your trip can go sideways. Your research doesn't have to.</p>
        <h2>The awkward truth</h2>
        <p>Most people only think about travel insurance after the suitcase has already boarded a different continent. We prefer the timeline where you compare first, panic second, and claim (if needed) with a straight face.</p>
        <ul>
          <li>Medical bills abroad are creative writing projects written by hospitals.</li>
          <li>Cancellation reasons range from "flu" to "the universe had other plans."</li>
          <li>Baggage policies exist so you don't have to invent a new wardrobe in a foreign currency.</li>
        </ul>
        <div class="cta-box">
          <p><strong>Ready to compare without the solemn tone?</strong></p>
          <p style="margin:0.5rem 0 1rem">Jump to the quote zone. We'll keep the jokes; the insurers can keep the fine print.</p>
          <a class="btn btn-primary" href="/compare.html">Compare travel insurance →</a>
        </div>
        <p>Disordia is a marketing platform. We help you discover and compare options. We do not sell policies ourselves. When you buy, you buy from a regulated partner.</p>
      `;
  }

  window.Disordia = {
    renderHeader,
    renderFooter,
    getPost,
    postBody,
    logoSvg
  };

  document.addEventListener("DOMContentLoaded", function () {
    const active = document.body.dataset.page || "";
    renderHeader(active);
    renderFooter();
  });
})();
