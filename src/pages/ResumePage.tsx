import { Download, ExternalLink } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { education, experience, profile } from "@/data/profile";

export default function ResumePage() {
  return (
    <>
      <PageHeader number={5} eyebrow="Resume" title="Resume" intro="A two-page summary of my experience, skills and projects.">
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={profile.resume.href} download={profile.resume.fileName} className="btn-primary">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </a>
          <a href={profile.resume.href} target="_blank" rel="noopener noreferrer" className="btn-secondary">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Open in a new tab
          </a>
        </div>
      </PageHeader>

      <div className="page-x grid gap-8 pb-20 lg:grid-cols-[1fr_18rem]">
        <Reveal className="glass hidden overflow-hidden p-2 md:block">
          <iframe
            src={`${profile.resume.href}#view=FitH`}
            title={`${profile.name} — resume (PDF)`}
            className="h-[min(80vh,1100px)] w-full rounded-xl bg-white"
            loading="lazy"
          />
        </Reveal>

        <Reveal as="aside" delay={100} className="glass h-fit space-y-6 p-6 text-[0.95rem]">
          <p className="text-sm text-muted md:hidden">Your browser may not preview PDFs inline — use the buttons above to open or download it.</p>
          <div>
            <h2 className="eyebrow">At a glance</h2>
            <ul className="mt-3 space-y-3">
              {experience.flatMap((job) =>
                job.positions.map((position) => (
                  <li key={`${job.company}-${position.title}`}>
                    <p className="font-medium">{position.title}</p>
                    <p className="text-muted">
                      {job.company} · {job.positions.length > 1 ? position.period : job.period}
                    </p>
                  </li>
                )),
              )}
              <li>
                <p className="font-medium">{education.degree}</p>
                <p className="text-muted">{education.school}</p>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow">Contact</h2>
            <p className="mt-2">
              <a href={`mailto:${profile.email}`} className="text-link inline-block break-all py-1">
                {profile.email}
              </a>
            </p>
          </div>
        </Reveal>
      </div>
    </>
  );
}
