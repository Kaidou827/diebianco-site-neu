import type { Metadata } from "next"
import CookieEinstellungenLink from "@/components/CookieEinstellungenLink"

export const metadata: Metadata = {
  title: "Datenschutzerklärung - Die Bianco",
  description:
    "Datenschutzerklärung des Friseursalons Die Bianco - Informationen zum Umgang mit Ihren personenbezogenen Daten.",
}

export default function DatenschutzPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between py-12 px-4 md:px-6 lg:px-8">
      <div className="container mx-auto px-6 py-8 md:px-8 lg:px-10 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-center text-[#333]">Datenschutzerklärung</h1>

        {/* Section 1 */}
        <div className="bg-white/90 rounded-lg shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-2xl font-bold mb-4 text-[#333]">1. Datenschutz auf einen Blick</h2>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Allgemeine Hinweise</h3>
            <p className="text-gray-700 mb-4">
              Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten
              passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie
              persönlich identifiziert werden können. Ausführliche Informationen zum Thema Datenschutz entnehmen Sie
              unserer unter diesem Text aufgeführten Datenschutzerklärung.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Datenerfassung auf dieser Website</h3>

            <h4 className="text-lg font-medium mb-2 text-[#333]">
              Wer ist verantwortlich für die Datenerfassung auf dieser Website?
            </h4>
            <p className="text-gray-700 mb-4">
              Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten können
              Sie dem Abschnitt „Hinweis zur Verantwortlichen Stelle" in dieser Datenschutzerklärung entnehmen.
            </p>

            <h4 className="text-lg font-medium mb-2 text-[#333]">Wie erfassen wir Ihre Daten?</h4>
            <p className="text-gray-700 mb-4">
              Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei kann es sich z. B. um
              Daten handeln, die Sie in ein Kontaktformular eingeben.
            </p>
            <p className="text-gray-700 mb-4">
              Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der Website durch unsere
              IT-Systeme erfasst. Das sind vor allem technische Daten (z. B. Internetbrowser, Betriebssystem oder
              Uhrzeit des Seitenaufrufs). Die Erfassung dieser Daten erfolgt automatisch, sobald Sie diese Website
              betreten.
            </p>

            <h4 className="text-lg font-medium mb-2 text-[#333]">Wofür nutzen wir Ihre Daten?</h4>
            <p className="text-gray-700 mb-4">
              Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten. Andere
              Daten können zur Analyse Ihres Nutzerverhaltens verwendet werden. Sofern über die Website Verträge
              geschlossen oder angebahnt werden können, werden die übermittelten Daten auch für Vertragsangebote,
              Bestellungen oder sonstige Auftragsanfragen verarbeitet.
            </p>

            <h4 className="text-lg font-medium mb-2 text-[#333]">Welche Rechte haben Sie bezüglich Ihrer Daten?</h4>
            <p className="text-gray-700 mb-4">
              Sie haben jederzeit das Recht, unentgeltlich Auskunft über Herkunft, Empfänger und Zweck Ihrer
              gespeicherten personenbezogenen Daten zu erhalten. Sie haben außerdem ein Recht, die Berichtigung oder
              Löschung dieser Daten zu verlangen. Wenn Sie eine Einwilligung zur Datenverarbeitung erteilt haben, können
              Sie diese Einwilligung jederzeit für die Zukunft widerrufen. Außerdem haben Sie das Recht, unter
              bestimmten Umständen die Einschränkung der Verarbeitung Ihrer personenbezogenen Daten zu verlangen. Des
              Weiteren steht Ihnen ein Beschwerderecht bei der zuständigen Aufsichtsbehörde zu.
            </p>
            <p className="text-gray-700 mb-4">
              Hierzu sowie zu weiteren Fragen zum Thema Datenschutz können Sie sich jederzeit an uns wenden.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Analyse-Tools und Tools von Drittanbietern</h3>
            <p className="text-gray-700 mb-4">
              Beim Besuch dieser Website kann Ihr Surf-Verhalten statistisch ausgewertet werden. Das geschieht vor allem
              mit sogenannten Analyseprogrammen.
            </p>
            <p className="text-gray-700">
              Detaillierte Informationen zu diesen Analyseprogrammen finden Sie in der folgenden Datenschutzerklärung.
            </p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-white/90 rounded-lg shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-2xl font-bold mb-4 text-[#333]">2. Allgemeine Hinweise und Pflichtinformationen</h2>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Datenschutz</h3>
            <p className="text-gray-700 mb-4">
              Die Betreiber dieser Seiten nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Wir behandeln Ihre
              personenbezogenen Daten vertraulich und entsprechend den gesetzlichen Datenschutzvorschriften sowie dieser
              Datenschutzerklärung.
            </p>
            <p className="text-gray-700 mb-4">
              Wenn Sie diese Website benutzen, werden verschiedene personenbezogene Daten erhoben. Personenbezogene
              Daten sind Daten, mit denen Sie persönlich identifiziert werden können. Die vorliegende
              Datenschutzerklärung erläutert, welche Daten wir erheben und wofür wir sie nutzen. Sie erläutert auch, wie
              und zu welchem Zweck das geschieht.
            </p>
            <p className="text-gray-700">
              Wir weisen darauf hin, dass die Datenübertragung im Internet (z. B. bei der Kommunikation per E-Mail)
              Sicherheitslücken aufweisen kann. Ein lückenloser Schutz der Daten vor dem Zugriff durch Dritte ist nicht
              möglich.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Hinweis zur verantwortlichen Stelle</h3>
            <p className="text-gray-700 mb-4">
              Die verantwortliche Stelle für die Datenverarbeitung auf dieser Website ist:
            </p>
            <div className="bg-gray-50 p-4 rounded border">
              <p className="text-gray-700 mb-2">
                <strong>Die Bianco</strong>
                <br />
                Siedlung Egelsberg 1<br />
                47802 Krefeld
              </p>
              <p className="text-gray-700">
                Telefon: +49 174 3091973
                <br />
                E-Mail: salon@diebianco.de
              </p>
            </div>
            <p className="text-gray-700 mt-4">
              Verantwortliche Stelle ist die natürliche oder juristische Person, die allein oder gemeinsam mit anderen
              über die Zwecke und Mittel der Verarbeitung von personenbezogenen Daten (z. B. Namen, E-Mail-Adressen o.
              Ä.) entscheidet.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Speicherdauer</h3>
            <p className="text-gray-700">
              Soweit innerhalb dieser Datenschutzerklärung keine speziellere Speicherdauer genannt wurde, verbleiben
              Ihre personenbezogenen Daten bei uns, bis der Zweck für die Datenverarbeitung entfällt. Wenn Sie ein
              berechtigtes Löschersuchen geltend machen oder eine Einwilligung zur Datenverarbeitung widerrufen, werden
              Ihre Daten gelöscht, sofern wir keine anderen rechtlich zulässigen Gründe für die Speicherung Ihrer
              personenbezogenen Daten haben (z. B. steuer- oder handelsrechtliche Aufbewahrungsfristen); im
              letztgenannten Fall erfolgt die Löschung nach Fortfall dieser Gründe.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">
              Allgemeine Hinweise zu den Rechtsgrundlagen der Datenverarbeitung auf dieser Website
            </h3>
            <p className="text-gray-700">
              Sofern Sie in die Datenverarbeitung eingewilligt haben, verarbeiten wir Ihre personenbezogenen Daten auf
              Grundlage von Art. 6 Abs. 1 lit. a DSGVO bzw. Art. 9 Abs. 2 lit. a DSGVO, sofern besondere Datenkategorien
              nach Art. 9 Abs. 1 DSGVO verarbeitet werden. Im Falle einer ausdrücklichen Einwilligung in die Übertragung
              personenbezogener Daten in Drittstaaten erfolgt die Datenverarbeitung außerdem auf Grundlage von Art. 49
              Abs. 1 lit. a DSGVO. Sofern Sie in die Speicherung von Cookies oder in den Zugriff auf Informationen in
              Ihr Endgerät (z. B. via Device-Fingerprinting) eingewilligt haben, erfolgt die Datenverarbeitung
              zusätzlich auf Grundlage von § 25 Abs. 1 TDDDG. Die Einwilligung ist jederzeit widerrufbar. Sind Ihre
              Daten zur Vertragserfüllung oder zur Durchführung vorvertraglicher Maßnahmen erforderlich, verarbeiten wir
              Ihre Daten auf Grundlage des Art. 6 Abs. 1 lit. b DSGVO. Des Weiteren verarbeiten wir Ihre Daten, sofern
              diese zur Erfüllung einer rechtlichen Verpflichtung erforderlich sind auf Grundlage von Art. 6 Abs. 1 lit.
              c DSGVO. Die Datenverarbeitung kann ferner auf Grundlage unseres berechtigten Interesses nach Art. 6 Abs.
              1 lit. f DSGVO erfolgen. Über die jeweils im Einzelfall einschlägigen Rechtsgrundlagen wird in den
              folgenden Absätzen dieser Datenschutzerklärung informiert.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Empfänger von personenbezogenen Daten</h3>
            <p className="text-gray-700">
              Im Rahmen unserer Geschäftstätigkeit arbeiten wir mit verschiedenen externen Stellen zusammen. Dabei ist
              teilweise auch eine Übermittlung von personenbezogenen Daten an diese externen Stellen erforderlich. Wir
              geben personenbezogene Daten nur dann an externe Stellen weiter, wenn dies im Rahmen einer
              Vertragserfüllung erforderlich ist, wenn wir gesetzlich hierzu verpflichtet sind (z. B. Weitergabe von
              Daten an Steuerbehörden), wenn wir ein berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO an der
              Weitergabe haben oder wenn eine sonstige Rechtsgrundlage die Datenweitergabe erlaubt. Beim Einsatz von
              Auftragsverarbeitern geben wir personenbezogene Daten unserer Kunden nur auf Grundlage eines gültigen
              Vertrags über Auftragsverarbeitung weiter. Im Falle einer gemeinsamen Verarbeitung wird ein Vertrag über
              gemeinsame Verarbeitung geschlossen.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">
              Widerruf Ihrer Einwilligung zur Datenverarbeitung
            </h3>
            <p className="text-gray-700">
              Viele Datenverarbeitungsvorgänge sind nur mit Ihrer ausdrücklichen Einwilligung möglich. Sie können eine
              bereits erteilte Einwilligung jederzeit widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten
              Datenverarbeitung bleibt vom Widerruf unberührt.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">
              Widerspruchsrecht gegen die Datenerhebung in besonderen Fällen sowie gegen Direktwerbung (Art. 21 DSGVO)
            </h3>
            <div className="bg-red-50 border border-red-200 p-4 rounded">
              <p className="text-gray-700 font-medium">
                WENN DIE DATENVERARBEITUNG AUF GRUNDLAGE VON ART. 6 ABS. 1 LIT. E ODER F DSGVO ERFOLGT, HABEN SIE
                JEDERZEIT DAS RECHT, AUS GRÜNDEN, DIE SICH AUS IHRER BESONDEREN SITUATION ERGEBEN, GEGEN DIE
                VERARBEITUNG IHRER PERSONENBEZOGENEN DATEN WIDERSPRUCH EINZULEGEN; DIES GILT AUCH FÜR EIN AUF DIESE
                BESTIMMUNGEN GESTÜTZTES PROFILING. DIE JEWEILIGE RECHTSGRUNDLAGE, AUF DENEN EINE VERARBEITUNG BERUHT,
                ENTNEHMEN SIE DIESER DATENSCHUTZERKLÄRUNG. WENN SIE WIDERSPRUCH EINLEGEN, WERDEN WIR IHRE BETROFFENEN
                PERSONENBEZOGENEN DATEN NICHT MEHR VERARBEITEN, ES SEI DENN, WIR KÖNNEN ZWINGENDE SCHUTZWÜRDIGE GRÜNDE
                FÜR DIE VERARBEITUNG NACHWEISEN, DIE IHRE INTERESSEN, RECHTE UND FREIHEITEN ÜBERWIEGEN ODER DIE
                VERARARBEITUNG DIENT DER GELTENDMACHUNG, AUSÜBUNG ODER VERTEIDIGUNG VON RECHTSANSPRÜCHEN (WIDERSPRUCH
                NACH ART. 21 ABS. 1 DSGVO).
              </p>
              <p className="text-gray-700 font-medium mt-4">
                WERDEN IHRE PERSONENBEZOGENEN DATEN VERARBEITET, UM DIREKTWERBUNG ZU BETREIBEN, SO HABEN SIE DAS RECHT,
                JEDERZEIT WIDERSPRUCH GEGEN DIE VERARBEITUNG SIE BETREFFENDER PERSONENBEZOGENER DATEN ZUM ZWECKE
                DERARTIGER WERBUNG EINZULEGEN; DIES GILT AUCH FÜR DAS PROFILING, SOWEIT ES MIT SOLCHER DIREKTWERBUNG IN
                VERBINDUNG STEHT. WENN SIE WIDERSPRECHEN, WERDEN IHRE PERSONENBEZOGENEN DATEN ANSCHLIESSEND NICHT MEHR
                ZUM ZWECKE DER DIREKTWERBUNG VERWENDET (WIDERSPRUCH NACH ART. 21 ABS. 2 DSGVO).
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">
              Beschwerderecht bei der zuständigen Aufsichtsbehörde
            </h3>
            <p className="text-gray-700">
              Im Falle von Verstößen gegen die DSGVO steht den Betroffenen ein Beschwerderecht bei einer
              Aufsichtsbehörde, insbesondere in dem Mitgliedstaat ihres gewöhnlichen Aufenthalts, ihres Arbeitsplatzes
              oder des Orts des mutmaßlichen Verstoßes zu. Das Beschwerderecht besteht unbeschadet anderweitiger
              verwaltungsrechtlicher oder gerichtlicher Rechtsbehelfe.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Recht auf Datenübertragbarkeit</h3>
            <p className="text-gray-700">
              Sie haben das Recht, Daten, die wir auf Grundlage Ihrer Einwilligung oder in Erfüllung eines Vertrags
              automatisiert verarbeiten, an sich oder an einen Dritten in einem gängigen, maschinenlesbaren Format
              aushändigen zu lassen. Sofern Sie die direkte Übertragung der Daten an einen anderen Verantwortlichen
              verlangen, erfolgt dies nur, soweit es technisch machbar ist.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Auskunft, Berichtigung und Löschung</h3>
            <p className="text-gray-700">
              Sie haben im Rahmen der geltenden gesetzlichen Bestimmungen jederzeit das Recht auf unentgeltliche
              Auskunft über Ihre gespeicherten personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der
              Datenverarbeitung und ggf. ein Recht auf Berichtigung oder Löschung dieser Daten. Hierzu sowie zu weiteren
              Fragen zum Thema personenbezogene Daten können Sie sich jederzeit an uns wenden.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Recht auf Einschränkung der Verarbeitung</h3>
            <p className="text-gray-700 mb-4">
              Sie haben das Recht, die Einschränkung der Verarbeitung Ihrer personenbezogenen Daten zu verlangen. Hierzu
              können Sie sich jederzeit an uns wenden. Das Recht auf Einschränkung der Verarbeitung besteht in folgenden
              Fällen:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>
                Wenn Sie die Richtigkeit Ihrer bei uns gespeicherten personenbezogenen Daten bestreiten, benötigen wir
                in der Regel Zeit, um dies zu überprüfen. Für die Dauer der Prüfung haben Sie das Recht, die
                Einschränkung der Verarbeitung Ihrer personenbezogenen Daten zu verlangen.
              </li>
              <li>
                Wenn die Verarbeitung Ihrer personenbezogenen Daten unrechtmäßig geschah/geschieht, können Sie statt der
                Löschung die Einschränkung der Datenverarbeitung verlangen.
              </li>
              <li>
                Wenn wir Ihre personenbezogenen Daten nicht mehr benötigen, Sie sie jedoch zur Ausübung, Verteidigung
                oder Geltendmachung von Rechtsansprüchen benötigen, haben Sie das Recht, statt der Löschung die
                Einschränkung der Verarbeitung Ihrer personenbezogenen Daten zu verlangen.
              </li>
              <li>
                Wenn Sie einen Widerspruch nach Art. 21 Abs. 1 DSGVO eingelegt haben, muss eine Abwägung zwischen Ihren
                und unseren Interessen vorgenommen werden. Solange noch nicht feststeht, wessen Interessen überwiegen,
                haben Sie das Recht, die Einschränkung der Verarbeitung Ihrer personenbezogenen Daten zu verlangen.
              </li>
            </ul>
            <p className="text-gray-700 mt-4">
              Wenn Sie die Verarbeitung Ihrer personenbezogenen Daten eingeschränkt haben, dürfen diese Daten – von
              ihrer Speicherung abgesehen – nur mit Ihrer Einwilligung oder zur Geltendmachung, Ausübung oder
              Verteidigung von Rechtsansprüchen oder zum Schutz der Rechte einer anderen natürlichen oder juristischen
              Person oder aus Gründen eines wichtigen öffentlichen Interesses der Europäischen Union oder eines
              Mitgliedstaats verarbeitet werden.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">SSL- bzw. TLS-Verschlüsselung</h3>
            <p className="text-gray-700 mb-4">
              Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der Übertragung vertraulicher Inhalte, wie zum
              Beispiel Bestellungen oder Anfragen, die Sie an uns als Seitenbetreiber senden, eine SSL- bzw.
              TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie daran, dass die Adresszeile des Browsers
              von „http://" auf „https://" wechselt und an dem Schloss-Symbol in Ihrer Browserzeile.
            </p>
            <p className="text-gray-700">
              Wenn die SSL- bzw. TLS-Verschlüsselung aktiviert ist, können die Daten, die Sie an uns übermitteln, nicht
              von Dritten mitgelesen werden.
            </p>
          </div>
        </div>

        {/* Section 3 */}
        <div className="bg-white/90 rounded-lg shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-2xl font-bold mb-4 text-[#333]">3. Datenerfassung auf dieser Website</h2>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Cookies</h3>
            <p className="text-gray-700 mb-4">
              Unsere Internetseiten verwenden so genannte „Cookies". Cookies sind kleine Datenpakete und richten auf
              Ihrem Endgerät keinen Schaden an. Sie werden entweder vorübergehend für die Dauer einer Sitzung
              (Session-Cookies) oder dauerhaft (permanente Cookies) auf Ihrem Endgerät gespeichert. Session-Cookies
              werden nach Ende Ihres Besuchs automatisch gelöscht. Permanente Cookies bleiben auf Ihrem Endgerät
              gespeichert, bis Sie diese selbst löschen oder eine automatische Löschung durch Ihren Webbrowser erfolgt.
            </p>
            <p className="text-gray-700 mb-4">
              Cookies können von uns (First-Party-Cookies) oder von Drittunternehmen stammen (sog. Third-Party-Cookies).
              Third-Party-Cookies ermöglichen die Einbindung bestimmter Dienstleistungen von Drittunternehmen innerhalb
              von Webseiten (z. B. Cookies zur Abwicklung von Zahlungsdienstleistungen).
            </p>
            <p className="text-gray-700 mb-4">
              Cookies haben verschiedene Funktionen. Zahlreiche Cookies sind technisch notwendig, da bestimmte
              Webseitenfunktionen ohne diese nicht funktionieren würden (z. B. die Warenkorbfunktion oder die Anzeige
              von Videos). Andere Cookies können zur Auswertung des Nutzerverhaltens oder zu Werbezwecken verwendet
              werden.
            </p>
            <p className="text-gray-700 mb-4">
              Cookies, die zur Durchführung des elektronischen Kommunikationsvorgangs, zur Bereitstellung bestimmter,
              von Ihnen erwünschter Funktionen (z. B. für die Warenkorbfunktion) oder zur Optimierung der Website (z. B.
              Cookies zur Messung des Webpublikums) erforderlich sind (notwendige Cookies), werden auf Grundlage von
              Art. 6 Abs. 1 lit. f DSGVO gespeichert, sofern keine andere Rechtsgrundlage angegeben wird. Der
              Websitebetreiber hat ein berechtigtes Interesse an der Speicherung von notwendigen Cookies zur technisch
              fehlerfreien und optimierten Bereitstellung seiner Dienste. Sofern eine Einwilligung zur Speicherung von
              Cookies und vergleichbaren Wiedererkennungstechnologien abgefragt wurde, erfolgt die Verarbeitung
              ausschließlich auf Grundlage dieser Einwilligung (Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG); die
              Einwilligung ist jederzeit widerrufbar.
            </p>
            <p className="text-gray-700 mb-4">
              Sie können Ihren Browser so einstellen, dass Sie über das Setzen von Cookies informiert werden und Cookies
              nur im Einzelfall erlauben, die Annahme von Cookies für bestimmte Fälle oder generell ausschließen sowie
              das automatische Löschen der Cookies beim Schließen des Browsers aktivieren. Bei der Deaktivierung von
              Cookies kann die Funktionalität dieser Website eingeschränkt sein.
            </p>
            <p className="text-gray-700">
              Welche Cookies und Dienste auf dieser Website eingesetzt werden, können Sie dieser Datenschutzerklärung
              entnehmen.
            </p>
            <p className="text-gray-700 mt-4">
              Ihre Einwilligung zu Statistik- und Marketing-Diensten können Sie jederzeit ändern oder widerrufen:{" "}
              <CookieEinstellungenLink className="underline text-[#333] hover:text-black" />
            </p>
          </div>

          {/* Abschnitt zur anonymen Zählung (lib/messung.ts). Vor dem Livegang vom Datenschutz gegenlesen lassen. */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Anonyme Reichweitenmessung ohne Cookies</h3>
            <p className="text-gray-700 mb-4">
              Wir zählen, wie oft unsere Seiten aufgerufen werden, wie weit sie gelesen werden, wie oft Anruf- und
              Anfrage-Schaltflächen angeklickt werden und wie viele Besuche das Anfrageformular beginnen und
              abschicken. Dafür setzen wir keine Cookies ein und speichern oder lesen keine Informationen auf Ihrem
              Endgerät. Es wird keine Kennung für Sie oder Ihr Gerät gebildet. Ihre IP-Adresse und Ihre Eingaben im
              Formular werden für diese Zählung nicht gespeichert.
            </p>
            <p className="text-gray-700 mb-4">
              Gespeichert werden ausschließlich Tagessummen je Seite, grober Herkunft (zum Beispiel Suchmaschine oder
              Anzeige) und Geräteart (Handy oder Computer). Ein Rückschluss auf einzelne Personen ist damit nicht
              möglich. Die Tagessummen liegen bei unserem Hosting-Dienstleister und werden nach 400 Tagen gelöscht.
            </p>
            <p className="text-gray-700">
              Soweit bei der Übertragung technisch bedingt Ihre IP-Adresse verarbeitet wird, erfolgt dies auf
              Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse besteht darin, die Website und
              das Anfrageformular zu verbessern.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Anfrage per E-Mail, Telefon oder Telefax</h3>
            <p className="text-gray-700 mb-4">
              Wenn Sie uns per E-Mail, Telefon oder Telefax kontaktieren, wird Ihre Anfrage inklusive aller daraus
              hervorgehenden personenbezogenen Daten (Name, Anfrage) zum Zwecke der Bearbeitung Ihres Anliegens bei uns
              gespeichert und verarbeitet. Diese Daten geben wir nicht ohne Ihre Einwilligung weiter.
            </p>
            <p className="text-gray-700 mb-4">
              Die Verarbeitung dieser Daten erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage
              mit der Erfüllung eines Vertrags zusammenhängt oder zur Durchführung vorvertraglicher Maßnahmen
              erforderlich ist. In allen übrigen Fällen beruht die Verarbeitung auf unserem berechtigten Interesse an
              der effektiven Bearbeitung der an uns gerichteten Anfragen (Art. 6 Abs. 1 lit. f DSGVO) oder auf Ihrer
              Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) sofern diese abgefragt wurde; die Einwilligung ist jederzeit
              widerrufbar.
            </p>
            <p className="text-gray-700">
              Die von Ihnen an uns per Kontaktanfragen übersandten Daten verbleiben bei uns, bis Sie uns zur Löschung
              auffordern, Ihre Einwilligung zur Speicherung widerrufen oder der Zweck für die Datenspeicherung entfällt
              (z. B. nach abgeschlossener Bearbeitung Ihres Anliegens). Zwingende gesetzliche Bestimmungen –
              insbesondere gesetzliche Aufbewahrungsfristen – bleiben unberührt.
            </p>
          </div>
        </div>

        {/* Section 4 */}
        <div className="bg-white/90 rounded-lg shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-2xl font-bold mb-4 text-[#333]">4. Plugins und Tools</h2>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Google Maps</h3>
            <p className="text-gray-700 mb-4">
              Diese Seite nutzt den Kartendienst Google Maps. Anbieter ist die Google Ireland Limited („Google"), Gordon
              House, Barrow Street, Dublin 4, Irland. Mit Hilfe dieses Dienstes können wir Kartenmaterial auf unserer
              Website einbinden.
            </p>
            <p className="text-gray-700 mb-4">
              Zur Nutzung der Funktionen von Google Maps ist es notwendig, Ihre IP-Adresse zu speichern. Diese
              Informationen werden in der Regel an einen Server von Google in den USA übertragen und dort gespeichert.
              Der Anbieter dieser Seite hat keinen Einfluss auf diese Datenübertragung. Wenn Google Maps aktiviert ist,
              kann Google zum Zwecke der einheitlichen Darstellung der Schriftarten Google Fonts verwenden. Beim Aufruf
              von Google Maps lädt Ihr Browser die benötigten Web Fonts in ihren Browsercache, um Texte und Schriftarten
              korrekt anzuzeigen.
            </p>
            <p className="text-gray-700 mb-4">
              Die Nutzung von Google Maps erfolgt im Interesse einer ansprechenden Darstellung unserer Online-Angebote
              und an einer leichten Auffindbarkeit der von uns auf der Website angegebenen Orte. Dies stellt ein
              berechtigtes Interesse im Sinne von Art. 6 Abs. 1 lit. f DSGVO dar. Sofern eine entsprechende Einwilligung
              abgefragt wurde, erfolgt die Verarbeitung ausschließlich auf Grundlage von Art. 6 Abs. 1 lit. a DSGVO und
              § 25 Abs. 1 TDDDG, soweit die Einwilligung die Speicherung von Cookies oder den Zugriff auf Informationen
              im Endgerät des Nutzers (z. B. Device-Fingerprinting) im Sinne des TDDDG umfasst. Die Einwilligung ist
              jederzeit widerrufbar.
            </p>
            <p className="text-gray-700 mb-4 break-words">
              Die Datenübertragung in die USA wird auf die Standardvertragsklauseln der EU-Kommission gestützt. Details
              finden Sie hier:
              <a
                href="https://privacy.google.com/businesses/gdprcontrollerterms/"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://privacy.google.com/businesses/gdprcontrollerterms/
              </a>{" "}
              und
              <a
                href="https://privacy.google.com/businesses/gdprcontrollerterms/sccs/"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://privacy.google.com/businesses/gdprcontrollerterms/sccs/
              </a>
              .
            </p>
            <p className="text-gray-700 mb-4 break-words">
              Mehr Informationen zum Umgang mit Nutzerdaten finden Sie in der Datenschutzerklärung von Google:
              <a
                href="https://policies.google.com/privacy?hl=de"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://policies.google.com/privacy?hl=de
              </a>
              .
            </p>
            <p className="text-gray-700 break-words">
              Das Unternehmen verfügt über eine Zertifizierung nach dem „EU-US Data Privacy Framework" (DPF). Der DPF
              ist ein Übereinkommen zwischen der Europäischen Union und den USA, der die Einhaltung europäischer
              Datenschutzstandards bei Datenverarbeitungen in den USA gewährleisten soll. Jedes nach dem DPF
              zertifizierte Unternehmen verpflichtet sich, diese Datenschutzstandards einzuhalten. Weitere Informationen
              hierzu erhalten Sie vom Anbieter unter folgendem Link:
              <a
                href="https://www.dataprivacyframework.gov/participant/5780"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.dataprivacyframework.gov/participant/5780
              </a>
              .
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-[#333]">Cloudflare Turnstile</h3>
            <p className="text-gray-700 mb-4">
              Wir nutzen auf unseren Formularen (z. B. Kontakt- und Terminanfrage) den Dienst Cloudflare Turnstile.
              Anbieter ist die Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA (nachfolgend
              Cloudflare).
            </p>
            <p className="text-gray-700 mb-4">
              Turnstile dient dazu, zu überprüfen, ob die Dateneingabe auf unseren Formularen durch einen Menschen oder
              durch ein automatisiertes Programm (Bot) erfolgt. So schützen wir unsere Formulare vor Spam und
              missbräuchlicher automatisierter Nutzung. Hierzu analysiert Turnstile das Verhalten der Websitebesucher
              anhand verschiedener Merkmale. Diese Analyse beginnt automatisch, sobald der Besucher ein mit Turnstile
              geschütztes Formular aufruft bzw. absendet. Zur Analyse wertet Turnstile verschiedene Informationen aus
              (z. B. IP-Adresse, Verweildauer auf der Website, vom Besucher getätigte Mausbewegungen oder Anfragen sowie
              Angaben des Browsers und des Betriebssystems). Die während der Analyse erfassten Daten werden an Cloudflare
              übermittelt.
            </p>
            <p className="text-gray-700 mb-4">
              Die Speicherung und Analyse erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Der Websitebetreiber hat
              ein berechtigtes Interesse daran, sein Kontaktformular vor missbräuchlichen automatisierten Zugriffen und
              vor Spam zu schützen.
            </p>
            <p className="text-gray-700 mb-4 break-words">
              Die Datenübertragung in die USA wird auf das EU-US Data Privacy Framework (DPF) gestützt; Cloudflare ist
              unter dem DPF zertifiziert. Zur Verarbeitung personenbezogener Daten in unserem Auftrag haben wir mit
              Cloudflare das Data Processing Addendum von Cloudflare abgeschlossen:
              <a
                href="https://www.cloudflare.com/cloudflare-customer-dpa/"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.cloudflare.com/cloudflare-customer-dpa/
              </a>
              .
            </p>
            <p className="text-gray-700 break-words">
              Weitere Informationen zu Cloudflare Turnstile finden Sie in der Datenschutzerklärung von Cloudflare:
              <a
                href="https://www.cloudflare.com/privacypolicy/"
                className="text-blue-600 hover:underline ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.cloudflare.com/privacypolicy/
              </a>
              .
            </p>
          </div>
        </div>

        {/* Bewerbungen */}
        <div id="bewerbung" className="bg-white/90 rounded-lg shadow-lg p-6 mb-6 border border-gray-200 scroll-mt-24">
          <h2 className="text-2xl font-bold mb-4 text-[#333]">Bewerbungen</h2>
          <p className="text-gray-700 mb-4">
            Wenn Sie sich über unsere Bewerbungsformulare (z. B. für eine Ausbildung oder eine Stelle als Friseur/in)
            bei uns bewerben, verarbeiten wir die von Ihnen gemachten Angaben (u. a. Name, Telefonnummer, ggf.
            E-Mail-Adresse und Ihre Antworten im Formular) ausschließlich zum Zweck der Durchführung des
            Bewerbungsverfahrens.
          </p>
          <p className="text-gray-700 mb-4">
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Anbahnung eines Beschäftigungsverhältnisses) i. V. m.
            § 26 BDSG.
          </p>
          <p className="text-gray-700 mb-4">
            Empfänger Ihrer Bewerbungsdaten ist ausschließlich DIE BIANCO. Die Bewerbungen gehen im Postfach
            businessdiebianco@gmail.com ein. Als Mail-Provider setzen wir Google (Gmail) ein; Google verarbeitet die
            E-Mails in unserem Auftrag als Auftragsverarbeiter.
          </p>
          <p className="text-gray-700 mb-4">
            Ihre Bewerbungsdaten werden bis zum Abschluss des Bewerbungsverfahrens und anschließend für höchstens
            weitere 6 Monate gespeichert und danach gelöscht – es sei denn, es kommt zu einem Beschäftigungsverhältnis
            oder Sie haben einer längeren Speicherung ausdrücklich zugestimmt.
          </p>
          <p className="text-gray-700">
            Sie können Ihre Einwilligung jederzeit widerrufen sowie Auskunft, Berichtigung oder Löschung Ihrer Daten
            verlangen. Wenden Sie sich dazu bitte an businessdiebianco@gmail.com.
          </p>
        </div>
      </div>
    </main>
  )
}
