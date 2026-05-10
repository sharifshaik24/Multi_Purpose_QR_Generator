export const inputFields = {
    url: `<div class="form-group">
            <label>Website URL</label>
            <input type="url" id="inp-url" class="form-control" placeholder="https://example.com" value="https://example.com">
          </div>`,
    text: `<div class="form-group">
            <label>Text Content</label>
            <textarea id="inp-text" class="form-control" placeholder="Enter your text here..."></textarea>
           </div>`,
    email: `<div class="form-group">
                <label>Email Address</label>
                <input type="email" id="inp-email" class="form-control" placeholder="you@example.com">
            </div>
            <div class="form-group">
                <label>Subject</label>
                <input type="text" id="inp-subject" class="form-control" placeholder="Email Subject">
            </div>
            <div class="form-group">
                <label>Message</label>
                <textarea id="inp-message" class="form-control" placeholder="Email Body"></textarea>
            </div>`,
    phone: `<div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="inp-phone" class="form-control" placeholder="+1234567890">
            </div>`,
    sms: `<div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="inp-sms-phone" class="form-control" placeholder="+1234567890">
            </div>
            <div class="form-group">
                <label>Message</label>
                <textarea id="inp-sms-msg" class="form-control" placeholder="SMS Message"></textarea>
            </div>`,
    wifi: `<div class="form-group">
                <label>Network Name (SSID)</label>
                <input type="text" id="inp-wifi-ssid" class="form-control" placeholder="Network Name">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="inp-wifi-pass" class="form-control" placeholder="Password">
            </div>
            <div class="form-group">
                <label>Encryption</label>
                <select id="inp-wifi-type">
                    <option value="WPA">WPA/WPA2/WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None</option>
                </select>
            </div>
            <div class="form-group toggle-group">
                <label>Hidden Network</label>
                <label class="switch">
                    <input type="checkbox" id="inp-wifi-hidden">
                    <span class="slider round"></span>
                </label>
            </div>`,
    vcard: `<div class="form-group">
                <label>First Name</label>
                <input type="text" id="inp-vc-fname" class="form-control" placeholder="John">
            </div>
            <div class="form-group">
                <label>Last Name</label>
                <input type="text" id="inp-vc-lname" class="form-control" placeholder="Doe">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" id="inp-vc-phone" class="form-control" placeholder="+1234567890">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="inp-vc-email" class="form-control" placeholder="john@example.com">
            </div>
            <div class="form-group">
                <label>Company</label>
                <input type="text" id="inp-vc-company" class="form-control" placeholder="Company Name">
            </div>
            <div class="form-group">
                <label>Website</label>
                <input type="url" id="inp-vc-url" class="form-control" placeholder="https://example.com">
            </div>`
};
