module.exports = (req, res) => {
	const discordId = req.query.discordId
	if (!discordId) return res.status(400).send("Missing discordId")

	const authUrl =
		"https://apis.roblox.com/oauth/v1/authorize" +
		"?client_id=" + process.env.ROBLOX_CLIENT_ID +
		"&response_type=code" +
		"&redirect_uri=" + encodeURIComponent(process.env.REDIRECT_URI) +
		"&scope=openid%20profile" +
		"&state=" + discordId

	res.redirect(authUrl)
}
