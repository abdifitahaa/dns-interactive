const sections = {
  "Your resolver": [
    ["How your computer chooses DNS", "Your device usually learns DNS server addresses from the network through DHCP or IPv6 router advertisements. Manual settings or a VPN can override them, sometimes only for specific domains.", "On home Wi-Fi you might ask your router. A work VPN might send only company names to a private resolver."],
    ["Check your Mac", "Run scutil --dns in Terminal. Look for nameserver under the default resolver and check for domain-specific entries. You can also open System Settings → Network → Wi-Fi → Details → DNS.", "If you see 192.168.0.1, that is your first DNS hop. Check the router’s Internet or WAN DNS settings to see where it forwards queries."],
    ["Google Public DNS and Chrome", "Google Public DNS offers 8.8.8.8 and 8.8.4.4. Using Google Search or Chrome alone tells you nothing about which DNS provider handles a lookup.", "In Chrome settings, search for Use secure DNS. A custom provider can handle browser queries independently of your Mac’s default."]
  ],
  Basics: [
    ["Second-level domain and subdomains", "Count labels from the right, starting just below the root. In example.com, com is the top-level domain and example is the second-level label.", "shop.example.com is a subdomain. api.shop.example.com is one level deeper. Both can share the example.com zone unless a child zone is delegated."],
    ["DNS · Domain Name System", "A shared directory that lets people use names and computers find addresses.", "A site can move to a new address while your bookmark stays www.example.com."],
    ["Domain name", "A name in the DNS directory. Read its parts from right to left, from broad to specific.", "In www.example.com, start with com, then example, then www."],
    ["Hostname", "A name used to reach a particular computer or service.", "www.example.com serves the website. mail.example.com handles mail."],
    ["IP address · Internet Protocol", "An address used to deliver data across networks.", "The simulator sends a web request to 192.0.2.1."],
    ["DNS resolution", "The process of looking up an answer for a name.", "Your browser starts with www.example.com and gets 192.0.2.1."],
    ["Query and response", "A query asks a question. A response carries an answer, directions or an error.", "Green asks for an address. Blue brings back the DNS reply."],
    ["Packet", "A small unit of data sent over a network.", "The moving dot represents a message. A real page usually takes many packets."]
  ],
  Servers: [
    ["Client and stub resolver", "The client asks for information. A stub resolver is the small DNS client on your device.", "Your browser needs an address, so your computer asks a recursive resolver."],
    ["Recursive resolver", "A server that finds the final answer for you, asking other servers as needed.", "With an empty cache, it asks the root, then the .com server, then the server for example.com."],
    ["Root server", "A starting point for finding the servers that handle each top-level domain.", "The root directs the resolver to the .com servers."],
    ["TLD · Top-level domain server", "A TLD is the last part of a name. Its servers keep directions to domains under it.", "The .com server points to the name servers for example.com."],
    ["Authoritative name server", "A server that publishes the official DNS records for a zone.", "It answers that www.example.com has address 192.0.2.1."],
    ["Zone and zone apex", "A zone is the part of DNS managed together. Its apex is the name at the top of that zone.", "The example.com zone can contain www.example.com. Its apex is example.com."],
    ["Delegation · Who is responsible?", "Before anyone visits a site, the parent publishes NS records naming the servers in charge of the child zone. This lets the child’s administrator manage its own records.", "In the demo, .com lists ns1.example.com for example.com. The administrator can change the IP for www.example.com without asking Verisign to edit .com."],
    ["Referral · Who should I ask next?", "During a lookup, the parent reads its delegation and sends the resolver a list of name servers to try. The resolver chooses one and asks it directly.", "The root points to the .com servers. One .com server points to ns1.example.com. Those are two referrals. The demo’s final reply, www.example.com → 192.0.2.1, is an authoritative answer."],
    ["Who runs .com, .net and .uk?", "Verisign operates .com and .net. Both zones use the same 13 name server identities. Nominet UK operates .uk with 8 listed identities. Each zone has its own delegations.", "For www.example.net, follow .net. For www.example.uk, follow .uk. Compare the official IANA listings below.", ["com", "net", "uk"]],
    ["Do all 13 servers know about example.com?", "Yes. Each serves the whole .com zone. Updates can take a little time to reach every copy. A single server name can represent many physical machines.", "The resolver can ask a.gtld-servers.net about any delegated .com domain. If that server is unavailable, it can try another. The letters do not divide domains alphabetically."],
    ["Subdomain or separate zone?", "A dot adds a level to a name. Only a delegation creates a new zone boundary. The simulator simplifies this by assuming a single handoff below the TLD.", "The example.com server can answer for api.shop.example.com itself. If shop.example.com is delegated, it returns another referral instead."],
    ["Glue record", "An address included with a referral so the resolver can reach the next server.", "To avoid a loop, .com supplies an IP for ns1.example.com along with its name."]
  ],
  Records: [
    ["DNS record", "One piece of information attached to a name. The record type tells you what it means.", "Ask for A to find a website’s IPv4 address or MX to find where mail goes."],
    ["A · IPv4 address", "Gives an address written as four numbers separated by dots.", "www.example.com → 192.0.2.1"],
    ["AAAA · IPv6 address", "Gives a longer address written with hexadecimal digits and colons.", "www.example.com → 2001:db8::1"],
    ["CNAME · Canonical name", "Makes one name an alias of another. Look up the target to get its address.", "www.example.com → origin.example.com → 192.0.2.1"],
    ["MX · Mail exchange", "Tells senders which server receives email. Lower numbers go first.", "For sam@example.com, try 10 mail.example.com before 20 backup.example.com."],
    ["NS · Name server", "Names a server responsible for a zone.", "example.com → ns1.example.com"],
    ["TXT · Text", "Stores a short message that other services can read.", "A service asks you to publish verification=demo to prove you control the domain."],
    ["SOA · Start of authority", "Lists a zone’s primary server, administrator contact, version number and update timers.", "When the serial number rises from 42 to 43, other servers know a newer copy exists."]
  ],
  "Cache & errors": [
    ["Cache hit and miss", "A cache saves recent answers. A hit means an answer is still usable. A miss means the resolver must look it up.", "Finish a lookup and press Play again for a hit. Change www to mail to reuse just the delegation. Clear cache starts a fresh lookup."],
    ["TTL · Time to live", "How long a DNS record can normally stay in a cache before it needs refreshing.", "A TTL of 300 seconds lets the resolver reuse the answer for five minutes."],
    ["NXDOMAIN · Nonexistent domain", "The requested name does not exist in DNS.", "You ask for missing.example.com and the server reports there is no such name."],
    ["NOERROR with no data", "The lookup succeeded, but the requested record type is absent.", "A name has an A record but no AAAA record. An IPv6 lookup returns no address."],
    ["SERVFAIL · Server failure", "The resolver could not finish the lookup. The name might still exist.", "The servers it needs fail to respond, so it cannot give you an answer."]
  ],
  "Web traffic": [
    ["Web server", "The computer or service that sends website content after DNS has found its address.", "Your browser connects to 192.0.2.1 to request the page."],
    ["HTTPS and TLS", "HTTPS is the secure form of the web protocol. TLS checks the server’s identity and encrypts the connection.", "Your browser checks the certificate for www.example.com before sending the request."],
    ["GET /", "A web request for the site’s home path.", "Opening https://www.example.com/ asks the server for /."],
    ["200 OK and HTML", "200 OK means the request succeeded. HTML describes the structure of a web page.", "The server replies with 200 OK and text/html. Your browser displays the headings and links."]
  ]
};

const demoNames = ["www.example.com", "example.com", "mail.example.com", "shop.example.com", "api.shop.example.com"];
const namePicker = $("lookupName");
for (const name of demoNames) namePicker.add(new Option(name, name));
function traceName() {
  const labels = ["top level", "second level", "third level", "fourth level"];
  const path = namePicker.value.split(".").reverse().map((part, i) => part + " (" + labels[i] + ")");
  $("levels").textContent = "Read right to left. The final dot represents the root and is usually hidden. " +
    namePicker.value + ".  →  root (.) → " + path.join(" → ");
  $("lookupAnswer").textContent = namePicker.value + " → 192.0.2." + (namePicker.selectedIndex + 1);
}
namePicker.onchange = traceName;
traceName();

let category = "All";
function listTerms() {
  const search = $("termSearch").value.trim().toLowerCase();
  $("lookupGuide").hidden = !!search || !["All", "Servers"].includes(category);
  $("entries").replaceChildren();
  for (const [group, terms] of Object.entries(sections)) {
    if (category !== "All" && category !== group) continue;
    const matches = terms.filter(row => row.join(" ").toLowerCase().includes(search));
    if (!matches.length) continue;
    const section = document.createElement("section");
    section.innerHTML = '<h2>'+group+'</h2><div class="cards">'+matches.map(([term, definition, example, zones]) =>
      `<article><h3>${term}</h3><p>${definition}</p><div><b>Example</b> ${example}${zones ? '<span class="registryLinks">' +
        zones.map(zone => `<a href="https://www.iana.org/domains/root/db/${zone}.html" target="_blank" rel="noopener">.${zone} ↗</a>`).join("") + '</span>' : ""}</div></article>`
    ).join("")+'</div>';
    $("entries").append(section);
  }
  if (!$("entries").children.length) $("entries").textContent = "No matches. Try another term or choose All.";
}
for (const label of ["All", ...Object.keys(sections)]) {
  const button = document.createElement("button");
  button.textContent = label;
  button.setAttribute("aria-pressed", label === category);
  button.onclick = () => {
    category = label;
    for (const item of $("categories").children) item.setAttribute("aria-pressed", item === button);
    listTerms();
  };
  $("categories").append(button);
}
$("termSearch").oninput = listTerms;
listTerms();

function setGlossary(open) {
  if (open) pause();
  $("glossary").hidden = !open;
  document.querySelector("main").hidden = open;
  document.querySelector("footer").hidden = open;
  for (const button of [$("sim"), $("glossaryTab")]) {
    const current = (button === $("glossaryTab")) === open;
    button.classList.toggle("active", current);
    if (current) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
}
const explainSimulator = $("sim").onclick;
$("sim").onclick = () => $("glossary").hidden ? explainSimulator() : setGlossary(false);
$("glossaryTab").onclick = () => setGlossary(true);
