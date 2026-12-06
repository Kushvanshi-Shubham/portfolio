import { ArrowRight, GraduationCap, MapPin, SearchCheck, ShieldCheck, Wrench } from "lucide-react";
import Link from "@/components/Link";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { certifications, education, profile } from "@/data/profile";

const values = [
  {
    icon: SearchCheck,
    title: "Start from the business problem",
    text: "What does a buyer or store team need to decide, and what's slowing them down? The pipeline or app follows from that.",
  },
  {
    icon: ShieldCheck,
    title: "Make data easy to trust",
    text: "Completeness and row-count checks before anything is published, so a report never goes out half-finished.",
  },
  {
    icon: Wrench,
    title: "Ship with guardrails",
    text: "Pull-request review, CI and a rolled-back trial before every database change, then a live check after each deploy.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader number={4} eyebrow="About" title="A bit about me" />

      <div className="page-x grid gap-12 pb-20 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div>
          <Reveal className="max-w-2xl space-y-5 text-lg leading-relaxed">
            <p>
              I joined {profile.company} in Gurugram as a Software Developer in September 2025, and since August 2026 I have led its
              data platform and internal apps — about 15 months of building data and software for a fashion retailer with around 600 stores. My work splits between two jobs that turn out to be closely linked: getting data out of SAP and into a shape
              people can report on, and building the internal apps that buyers, vendors and staff use every day. I run most of it as
              parallel AI-assisted workstreams, with pull-request review, CI and a rolled-back trial before every database change.
            </p>
            <p className="text-muted">
              Before V2 Retail I learned full-stack development by building personal projects with React, Node.js and MongoDB, and
              tested early Web3 games as a beta tester with IndiGG. Outside work I'm building{" "}
              <Link to="/projects/kliptos" className="text-link text-ink">
                Kliptos
              </Link>
              , an AI studio that turns an idea, a script or a trend into finished Hindi, Hinglish or English Shorts.
            </p>
          </Reveal>

          <h2 className="eyebrow mb-5 mt-14">How I work</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {values.map((item, index) => (
              <Reveal as="li" key={item.title} delay={index * 90} className="glass lift group p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
                  <item.icon className="icon-float h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold leading-snug">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
              </Reveal>
            ))}
          </ul>

          <Reveal className="mt-12">
            <Link to="/contact" className="btn-primary">
              Get in touch
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <Reveal as="aside" delay={120} className="glass h-fit space-y-7 p-6 text-[0.95rem]">
          <div>
            <h2 className="eyebrow flex items-center gap-2">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Education
            </h2>
            <p className="mt-2 font-medium">{education.degree}</p>
            <p className="text-muted">{education.school}</p>
          </div>
          <div>
            <h2 className="eyebrow">Certifications</h2>
            <ul className="mt-2 space-y-1.5">
              {certifications.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow flex items-center gap-2">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Based in
            </h2>
            <p className="mt-2">{profile.location}, India</p>
          </div>
        </Reveal>
      </div>
    </>
  );
}
