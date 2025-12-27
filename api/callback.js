const fs = require("fs")
const fetch = (...args) =>
	import("node-fetch").then(({ default: fetch }) => fetch(...args))

const FILE = "./verified.json"

function load() {
	if (!fs.existsSync(FILE)) return {}
	return JSON.parse(fs.readFileSync(FILE, "utf8") || "{}")
}

function save(data) {
	fs.writeFileSync(FILE, JSON.stringify(data, null, 2))
}

module.exports = async (req, res) => {
	const { code, state: discordId } = req.query
	if (!code || !discordId) return res.status(400).send("Invalid callback")

	try {
		const tokenRes = await fetch("https://apis.roblox.com/oauth/v1/token", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				grant_type: "authorization_code",
				code,
				client_id: process.env.ROBLOX_CLIENT_ID,
				client_secret: process.env.ROBLOX_CLIENT_SECRET,
				redirect_uri: process.env.REDIRECT_URI
			})
		})

		const token = await tokenRes.json()
		if (!token.access_token) return res.send("Token error")

		const userRes = await fetch("https://apis.roblox.com/oauth/v1/userinfo", {
			headers: { Authorization: `Bearer ${token.access_token}` }
		})

		const user = await userRes.json()

		const verified = load()
		verified[discordId] = {
			robloxId: user.sub,
			robloxName: user.preferred_username || user.name,
			verifiedAt: new Date().toISOString()
		}
		save(verified)

		res.send("Verificación completada. Vuelve a Discord.")
	} catch (err) {
		console.error(err)
		res.send("Internal error")
	}
}
