"use client"

import type React from "react"

import { useState, useRef } from "react"
import Image from "next/image"
import Navigation from "@/components/Navigation"
import SiteFooter from "@/components/SiteFooter"

// Add this CSS for the shine effects
import "../globals.css"

const GemeinsamErleben = () => {
  const formRef = useRef<HTMLDivElement>(null)
  const [formData, setFormData] = useState({
    recommenderName: "",
    recommenderEmail: "",
    recommendedName: "",
    recommendedContact: "",
    reason: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState("")

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setIsSubmitting(true)
    setSubmitMessage("")

    const payload = {
      firstname: formData.recommenderName,
      email: formData.recommenderEmail,
      phone: formData.recommendedContact,
      message: [
        `Empfehlende Person: ${formData.recommenderName}`,
        `Empfohlene Person: ${formData.recommendedName}`,
        `Kontakt der empfohlenen Person: ${formData.recommendedContact}`,
        formData.reason ? `Grund: ${formData.reason}` : "Grund: -",
      ].join("\n"),
      pageUri: window.location.href,
      pageName: document.title,
      hutk:
        document.cookie
          .split("; ")
          .find((row) => row.startsWith("hubspotutk="))
          ?.split("=")[1] ?? undefined,
    }

    try {
      const res = await fetch("/api/hubspot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      let json: { ok: boolean; message: string }
      if (res.headers.get("content-type")?.includes("application/json")) {
        json = await res.json()
      } else {
        const txt = await res.text()
        throw new Error(`Unerwartete Antwort: ${txt}`)
      }

      if (json.ok) {
        form.reset()
        window.location.assign("/gemeinsam-erleben/danke")
        return
      } else {
        setSubmitMessage(json.message || "Fehler beim Senden der Empfehlung.")
      }
    } catch (error) {
      console.error(error)
      setSubmitMessage("Netzwerk- oder Serverfehler. Bitte spaeter erneut versuchen.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="bg-stone text-white min-h-screen">
      {/* Navigation Component */}
      <Navigation />

      {/* Hero Section with Background Image */}
      <section className="py-16 md:py-24 relative overflow-hidden bg-stone">
        <div className="absolute inset-0 opacity-30">
          <Image src="/luxury-salon-friends.png" alt="Salon Experience" fill className="object-cover" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 to-ink/90"></div>
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight mb-6 text-white">
              Verwöhnerlebnis <span className="text-gold">verschenken</span>
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-gold to-transparent mx-auto mb-8"></div>
            <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-8">
              Hast du jemanden, der sich eine echte Auszeit verdient hat? Schenke einen besonderen Moment bei DIE BIANCO
              und werde selbst belohnt.
            </p>

            <button
              onClick={scrollToForm}
              className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:ring-offset-2 hover:bg-gold/85"
            >
              Jetzt Termin vereinbaren
            </button>
          </div>
        </div>
      </section>

      {/* Rewards Section - NEW */}
      <section className="py-20 bg-stone relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          {/* Section Heading */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-serif text-3xl md:text-4xl mb-6">
              Deine <span className="text-gold">Belohnungen</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-gold to-transparent mx-auto mb-6"></div>
            <p className="text-lg text-white/80">
              Je mehr Freunde du empfiehlst, desto mehr exklusive Vorteile warten auf dich
            </p>
          </div>

          {/* Rewards Tiers */}
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Tier 1 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden shadow-sm border border-white/10 transform transition-transform duration-300 hover:scale-105">
              <div className="bg-gold/30 p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-serif text-xl text-gold">1 Empfehlung</h3>
                <div className="w-12 h-12 bg-gold rounded-md flex items-center justify-center text-ink font-serif text-xl">
                  1
                </div>
              </div>
              <div className="p-6 flex items-center justify-center">
                <p className="text-white/90 font-medium text-xl">5% Rabatt</p>
              </div>
            </div>

            {/* Tier 2 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden shadow-sm border border-white/10 transform transition-transform duration-300 hover:scale-105">
              <div className="bg-gold/30 p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-serif text-xl text-gold">3 Empfehlungen</h3>
                <div className="w-12 h-12 bg-gold rounded-md flex items-center justify-center text-ink font-serif text-xl">
                  3
                </div>
              </div>
              <div className="p-6 flex items-center justify-center">
                <p className="text-white/90 font-medium text-xl">15% Rabatt</p>
              </div>
            </div>

            {/* Tier 3 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden shadow-sm border border-white/10 transform transition-transform duration-300 hover:scale-105">
              <div className="bg-gold/40 p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-serif text-xl text-gold">5 Empfehlungen</h3>
                <div className="w-12 h-12 bg-gold rounded-md flex items-center justify-center text-ink font-serif text-xl">
                  5
                </div>
              </div>
              <div className="p-6 flex items-center justify-center">
                <p className="text-white/90 font-medium text-xl">20% Rabatt</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Feature Section */}
      <section className="py-20 bg-stone relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>

        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="relative overflow-hidden shadow-xl rounded-md">
                <Image
                  src="/empf.jpeg"
                  alt="Salon Experience"
                  width={600}
                  height={400}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="text-gold font-serif text-xl">Mehr als ein Friseurbesuch</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-serif text-3xl md:text-4xl mb-6">
                Eine <span className="text-gold">Auszeit</span> für Körper, Geist und Stil
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-gold to-transparent mb-6"></div>

              <div className="space-y-6 mb-8">
                <div className="flex items-start">
                  <div className="w-10 h-10 bg-black/20 backdrop-blur-sm flex items-center justify-center mr-4 flex-shrink-0 rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gold"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-medium text-lg mb-1 text-white">Persönliche Beratung</h3>
                    <p className="text-white/70">
                      Eine Typ- & Farbberatung, die den individuellen Charakter unterstreicht
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-10 h-10 bg-black/20 backdrop-blur-sm flex items-center justify-center mr-4 flex-shrink-0 rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gold"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-medium text-lg mb-1 text-white">Hochwertige Pflege</h3>
                    <p className="text-white/70">Exklusive Produkte für Haar & Seele von renommierten Marken</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-10 h-10 bg-black/20 backdrop-blur-sm flex items-center justify-center mr-4 flex-shrink-0 rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gold"
                    >
                      <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                      <line x1="6" y1="1" x2="6" y2="4"></line>
                      <line x1="10" y1="1" x2="10" y2="4"></line>
                      <line x1="14" y1="1" x2="14" y2="4"></line>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-medium text-lg mb-1 text-white">Entspanntes Ambiente</h3>
                    <p className="text-white/70">
                      Zeit zum Ankommen, Loslassen und für sich selbst in stilvoller Atmosphäre
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={scrollToForm}
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:ring-offset-2 hover:bg-gold/85"
              >
                Jetzt Termin vereinbaren
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Simplified Process Section */}
      <section className="py-20 bg-stone relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-serif text-3xl md:text-4xl mb-6 text-white">
              So einfach <span className="text-gold">funktioniert&apos;s</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-gold to-transparent mx-auto"></div>
          </div>

          {/* Simple Card Layout */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden border border-white/10">
              <div className="p-6 text-center">
                <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-gold/85">
                  <span className="text-white font-serif text-xl">1</span>
                </div>
                <h3 className="font-serif text-xl mb-3 text-gold">Empfehlung</h3>
                <p className="text-white/80">
                  Fülle das Formular aus und empfiehl uns eine Person, die sich eine besondere Auszeit verdient hat.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden border border-white/10">
              <div className="p-6 text-center">
                <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-gold/85">
                  <span className="text-white font-serif text-xl">2</span>
                </div>
                <h3 className="font-serif text-xl mb-3 text-gold">Kontaktaufnahme</h3>
                <p className="text-white/80">
                  Wir melden uns stilvoll und diskret bei deiner Empfehlung mit einem charmanten Willkommensgruß.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-black/20 backdrop-blur-sm rounded-md overflow-hidden border border-white/10">
              <div className="p-6 text-center">
                <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-gold/85">
                  <span className="text-white font-serif text-xl">3</span>
                </div>
                <h3 className="font-serif text-xl mb-3 text-gold">Dankeschön</h3>
                <p className="text-white/80">
                  Als kleines Dankeschön erhältst du eine exklusive Überraschung bei deinem nächsten Besuch.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <button
              onClick={scrollToForm}
              className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:ring-offset-2 hover:bg-gold/85"
            >
              Jetzt Termin vereinbaren
            </button>
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-20 bg-stone text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gold/3 -skew-x-12 transform origin-top-right opacity-30"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-4xl mb-6 text-white">Was unsere Kunden sagen</h2>
              <div className="w-24 h-1 bg-gradient-to-r from-gold to-transparent mx-auto"></div>
            </div>

            <div className="bg-black/20 backdrop-blur-sm border border-white/10 p-8 md:p-10 relative mb-10 rounded-md">
              <div className="absolute -top-4 -left-4 text-gold text-6xl opacity-30">&quot;</div>
              <div className="absolute -bottom-4 -right-4 text-gold text-6xl opacity-30">&quot;</div>

              <blockquote className="text-lg md:text-xl text-white/90 italic text-center mb-8">
                Ich habe meiner besten Freundin einen Termin bei DIE BIANCO geschenkt. Sie war begeistert von der
                persönlichen Beratung und dem entspannten Ambiente. Ein Geschenk, das wirklich von Herzen kam und mit
                Herz empfangen wurde. Als Dankeschön erhielt ich einen tollen Rabatt auf meine nächste Behandlung!
              </blockquote>

              <div className="flex items-center justify-center">
                <div className="w-12 h-12 bg-black/20 backdrop-blur-sm flex items-center justify-center mr-4 rounded-md">
                  <span className="text-gold font-serif text-xl">S</span>
                </div>
                <div>
                  <p className="font-medium text-gold">Sarah M.</p>
                  <p className="text-white/60 text-sm">Zufriedene Kundin</p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={scrollToForm}
                className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:ring-offset-2 hover:bg-gold/85"
              >
                Jetzt Termin vereinbaren
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section with Visual Elements */}
      <section ref={formRef} className="py-20 bg-stone relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl mb-6 text-white">
                Wen möchtest du <span className="text-gold">verwöhnen</span> lassen?
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-gold to-transparent mb-6"></div>

              <p className="text-white/70 mb-8">
                Fülle das Formular aus und wir kümmern uns um den Rest. Deine Empfehlung wird diskret und stilvoll
                kontaktiert.
              </p>

              <div className="bg-black/20 backdrop-blur-sm p-6 border border-white/10 rounded-md">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-black/20 backdrop-blur-sm flex items-center justify-center mr-4 flex-shrink-0 rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gold"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  </div>
                  <p className="text-white/80 italic">
                    &quot;Das perfekte Geschenk für jemanden, der sich eine Auszeit verdient hat.&quot;
                  </p>
                </div>
              </div>
            </div>

            <div>
              <form
                onSubmit={handleSubmit}
                className="backdrop-blur-md bg-black/20 rounded-md p-8 md:p-10 shadow-[0_20px_70px_-15px_rgba(0,0,0,0.1)] border border-white/10"
              >
                {/* Your Information */}
                <div className="mb-8">
                  <h4 className="font-serif text-xl mb-4 text-gold">Deine Angaben</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="recommenderName" className="block text-sm font-medium text-white/80 mb-2">
                        Dein Name
                      </label>
                      <input
                        type="text"
                        id="recommenderName"
                        name="recommenderName"
                        value={formData.recommenderName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-md border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all placeholder-white/50"
                      />
                    </div>
                    <div>
                      <label htmlFor="recommenderEmail" className="block text-sm font-medium text-white/80 mb-2">
                        Deine E-Mail
                      </label>
                      <input
                        type="email"
                        id="recommenderEmail"
                        name="recommenderEmail"
                        value={formData.recommenderEmail}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-md border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all placeholder-white/50"
                      />
                    </div>
                  </div>
                </div>

                {/* Recommended Person */}
                <div className="mb-8">
                  <h4 className="font-serif text-xl mb-4 text-gold">Person, die du empfehlen möchtest</h4>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="recommendedName" className="block text-sm font-medium text-white/80 mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        id="recommendedName"
                        name="recommendedName"
                        value={formData.recommendedName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-md border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all placeholder-white/50"
                      />
                    </div>
                    <div>
                      <label htmlFor="recommendedContact" className="block text-sm font-medium text-white/80 mb-2">
                        Kontakt (E-Mail/Telefon)
                      </label>
                      <input
                        type="text"
                        id="recommendedContact"
                        name="recommendedContact"
                        value={formData.recommendedContact}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-md border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all placeholder-white/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="reason" className="block text-sm font-medium text-white/80 mb-2">
                      Warum verdient diese Person eine besondere Auszeit? (optional)
                    </label>
                    <textarea
                      id="reason"
                      name="reason"
                      value={formData.reason}
                      onChange={handleChange}
                      rows={5}
                      className="w-full px-4 py-3 rounded-md border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all resize-none placeholder-white/50"
                      placeholder="Erzähl uns kurz, warum..."
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:ring-offset-2 hover:bg-gold/85"
                >
                  {isSubmitting ? "Sende..." : "Empfehlung absenden"}
                </button>
                {submitMessage && <p className="mt-4 text-sm text-red-300">{submitMessage}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - matching homepage */}
      <SiteFooter />
    </div>
  )
}

export default GemeinsamErleben
