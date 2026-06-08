// React single-file portfolio component (Tailwind CSS expected in project)
// Default export: Portfolio
// Includes: professional UI/UX layout, responsive header, hero, skills, projects, contact form,
// download resume button linked to your Google Drive file (direct download). 
// Notes: This uses Tailwind utility classes. If you don't use Tailwind, copy the CSS into your project
// or convert classes to your preferred styling method.

import React from "react";

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 antialiased">
      {/* NAVBAR */}
      <header className="bg-gradient-to-r from-[#a67c52] to-[#d2b48c] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-lg font-semibold">NH</div>
              <div>
                <a href="#" className="text-xl font-bold tracking-tight">Nikita Hirap</a>
                <p className="text-xs opacity-90">Web Developer · Fashion & AI</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <a href="#about" className="hover:text-gray-100">About</a>
              <a href="#skills" className="hover:text-gray-100">Skills</a>
              <a href="#projects" className="hover:text-gray-100">Projects</a>
              <a href="#contact" className="hover:text-gray-100">Contact</a>
              <a
                href="https://drive.google.com/uc?export=download&id=1uXyLYnUodvx_DmSMEqthUPBfaGZzI94n"
                className="ml-4 inline-flex items-center gap-2 rounded-md bg-white text-[#a67c52] px-4 py-2 font-semibold shadow-md hover:scale-[1.03] transition-transform"
                download
              >
                Download Resume
              </a>
            </nav>

            {/* mobile menu toggle (simple) */}
            <div className="md:hidden">
              <MobileMenu />
            </div>
          </div>
        </div>
      </header>

      {/* HERO */}
      <main className="max-w-6xl mx-auto px-6 lg:px-8">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-16">
          <div>
            <p className="text-sm font-medium text-[#5a4033]">Hi, I'm</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">Nikita Hirap</h1>
            <p className="mt-4 text-lg text-gray-700 max-w-xl">
              I design and build modern, accessible web experiences — using React, Angular, and backend tech.
              I blend fashion-forward UI with robust engineering for polished products.
            </p>

            <div className="mt-6 flex gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 bg-[#5a4033] text-white px-5 py-3 rounded-md font-medium shadow hover:translate-y-[-2px] transition-transform"
              >
                View Projects
              </a>

              <a
                href="mailto:hirapnikitacs222317@gmail.com"
                className="inline-flex items-center gap-2 border border-[#a67c52] text-[#5a4033] px-5 py-3 rounded-md font-medium bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                Contact Me
              </a>
            </div>

            <div className="mt-6 flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <strong className="text-[#a67c52]">Role:</strong>
                <span>Web Developer / Student</span>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <strong className="text-[#a67c52]">Location:</strong>
                <span>Mumbai, India</span>
              </div>
            </div>
          </div>

          <div className="relative">
            {/* card with UI showcase */}
            <div className="rounded-2xl bg-white p-6 shadow-2xl transform transition-all hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-[#5a4033]">Featured Project</h3>
                  <p className="text-sm text-gray-600">FashionAI - Virtual Stylist</p>
                </div>
                <span className="text-xs text-gray-500">MERN + Flask</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="h-28 rounded-lg bg-gradient-to-br from-[#f7efe6] to-[#efe2d1] flex items-center justify-center text-xs text-[#5a4033]">Preview</div>
                <div className="h-28 rounded-lg bg-gradient-to-br from-[#f7efe6] to-[#efe2d1] flex items-center justify-center text-xs text-[#5a4033]">Try-on</div>
                <div className="h-28 rounded-lg bg-white/60 border border-dashed border-[#e6d6c0] flex items-center justify-center text-xs text-gray-500">AI</div>
                <div className="h-28 rounded-lg bg-white/60 border border-dashed border-[#e6d6c0] flex items-center justify-center text-xs text-gray-500">Checkout</div>
              </div>

              <div className="mt-4 flex gap-3">
                <a href="https://student-managment-system-by-pushpak.netlify.app/" target="_blank" rel="noreferrer" className="text-sm font-medium text-[#a67c52] hover:underline">View site</a>
                <a href="#projects" className="ml-auto inline-flex items-center gap-2 bg-[#a67c52] text-white px-3 py-2 rounded-md text-sm">See more</a>
              </div>
            </div>

            {/* subtle background shapes */}
            <div className="absolute -right-8 -bottom-8 w-48 h-48 rounded-full bg-[#f1e7dd] opacity-70 blur-xl"></div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="py-12">
          <div className="prose max-w-3xl mx-auto text-center prose-headings:text-[#5a4033] prose-p:text-gray-700">
            <h2>About Me</h2>
            <p>
              I'm a final-year BSc Computer Science student who builds production-ready frontends and lightweight backends.
              I focus on accessibility, performance and UI/UX — designing interfaces that look beautiful and work reliably.
            </p>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="py-12">
          <h2 className="text-2xl font-semibold text-center text-[#a67c52]">Skills</h2>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              "HTML",
              "CSS (Tailwind/BEM)",
              "JavaScript (ES6+)",
              "React",
              "Angular",
              "Node.js & Express",
              "MongoDB",
              "Python / Flask",
            ].map((s) => (
              <div key={s} className="bg-white rounded-xl p-4 shadow hover:shadow-lg transform hover:-translate-y-1 transition-all">
                <p className="text-sm font-medium text-[#5a4033]">{s}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="py-12">
          <h2 className="text-2xl font-semibold text-center text-[#a67c52]">Projects</h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            <ProjectCard
              title="FashionAI - Virtual Stylist"
              desc="Virtual try-on system + recommender. Frontend: React, Backend: Flask + Node. Features: try-on, wishlist, AI suggestions."
              href="https://nikitahirap.github.io/fashion-site/"
            />

            <ProjectCard
              title="Student-hub"
              desc="Full-Stack Academic Management System (MERN)"
              href="#https://student-managment-system-by-pushpak.netlify.app/"
            />

            <ProjectCard
              title="Rock-Paper-Scissors"
              desc="Interactive game built with vanilla JS / Python (game prototype). Good for demonstrating logic and UI polish."
              href="https://nikitahirap.github.io/stone-paper-scissor/"
            />

          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="py-12">
          <h2 className="text-2xl font-semibold text-center text-[#a67c52]">Contact</h2>
          <div className="mt-6 max-w-2xl mx-auto">
            <form
              className="grid grid-cols-1 gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                // simple client-side validation & message
                const target = e.target;
                const data = new FormData(target);
                const name = data.get("name");
                const message = data.get("message");
                if (!name || !message) return alert("Please fill required fields.");
                alert("Thanks " + name + ", message sent (demo). Use Formspree or Netlify forms for production.");
                target.reset();
              }}
            >
              <input name="name" placeholder="Your name" className="p-3 rounded-md border" />
              <input name="email" placeholder="Your email" className="p-3 rounded-md border" />
              <textarea name="message" placeholder="Your message" className="p-3 rounded-md border h-32"></textarea>
              <div className="flex gap-3 justify-center">
                <button type="submit" className="bg-[#5a4033] text-white px-6 py-2 rounded-md shadow">Send Message</button>
                <a href="https://drive.google.com/uc?export=download&id=1uXyLYnUodvx_DmSMEqthUPBfaGZzI94n" download className="inline-flex items-center gap-2 border border-[#a67c52] text-[#5a4033] px-4 py-2 rounded-md">Download Resume</a>
              </div>
            </form>

            <div className="mt-6 text-center text-gray-600">
              <p>Email: <a href="mailto:hirapnikitacs222317@gmail.com" className="text-[#a67c52]">hirapnikitacs222317@gmail.com</a></p>
              <p className="mt-2">GitHub: <a href="https://github.com/nikitahirap" className="text-[#a67c52]">github.com/nikitahirap</a></p>
            </div>
          </div>
        </section>

        <footer className="py-8 text-center text-sm text-gray-500">© 2025 Nikita Hirap — Built with care for UI/UX</footer>
      </main>
    </div>
  );
}

/* ----------------- Helper components ----------------- */

function MobileMenu() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button aria-label="menu" onClick={() => setOpen(!open)} className="inline-flex items-center justify-center p-2 rounded-md bg-white/10">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white"><path d="M4 6h16M4 12h16M4 18h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
      </button>
      {open && (
        <div className="absolute right-4 mt-2 w-48 bg-white rounded-md shadow-lg p-3 text-sm text-gray-800">
          <a className="block py-1" href="#about">About</a>
          <a className="block py-1" href="#skills">Skills</a>
          <a className="block py-1" href="#projects">Projects</a>
          <a className="block py-1" href="#contact">Contact</a>
          <a className="block py-1 text-[#a67c52]" href="https://drive.google.com/uc?export=download&id=1uXyLYnUodvx_DmSMEqthUPBfaGZzI94n" download>Download Resume</a>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ title, desc, href }) {
  return (
    <article className="bg-white rounded-xl p-5 shadow hover:shadow-2xl transition-transform transform hover:-translate-y-2">
      <h3 className="text-lg font-semibold text-[#5a4033]">{title}</h3>
      <p className="mt-2 text-sm text-gray-600">{desc}</p>
      <div className="mt-4 flex items-center gap-3">
        <a href={href} target="_blank" rel="noreferrer" className="text-sm font-medium text-[#a67c52] hover:underline">View</a>
        <span className="ml-auto text-xs text-gray-400">React · UX</span>
      </div>
    </article>
  );
}

/* ----------------- Angular snippet & deployment notes -----------------

Angular: If you want the same UI in Angular, create a component (e.g., portfolio.component.ts/html/scss). 
Here's a short example of an Angular component HTML for the hero and Download button:

<!-- portfolio.component.html -->
<section class="hero">
  <div class="container">
    <h1>Nikita Hirap</h1>
    <p>I design modern web experiences using Angular & React.</p>
    <a href="https://drive.google.com/uc?export=download&id=1uXyLYnUodvx_DmSMEqthUPBfaGZzI94n" class="btn" download>Download Resume</a>
  </div>
</section>

// portfolio.component.ts (basic)
import { Component } from '@angular/core';

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrls: ['./portfolio.component.scss']
})
export class PortfolioComponent {}

Deployment notes:
- For React: create-react-app or Vite + Tailwind. Build and host on GitHub Pages, Netlify, or Vercel.
- For Angular: angular-cli to build, host on Netlify/Vercel or any static host after `ng build --prod`.
- For contact form in production use Formspree, Netlify Forms, or a small serverless function (Vercel serverless, Netlify functions).

--------------------------------------------------------------------- */
