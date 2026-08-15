const express = require('express')
const app = express()
const UrlRoute = require('./routes/url')
const { connectToMongoDB } = require('./connect')
const URL = require('./models/url')

connectToMongoDB('mongodb://localhost:27017/short-url')
    .then(() => console.log('MongoDb connected'))

app.use(express.json())
app.get('/:shortId', async (req, res) => {
    const shortId = req.params.shortId

    const entry = await URL.findOneAndUpdate(
        { shortId },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now(),
                },
            },
        }
    )

    if (!entry) {
        return res.status(404).json({
            error: 'Short URL not found'
        })
    }

    console.log("REDIRECT URL:", entry.redirectURL)

    return res.redirect(entry.redirectURL)
})
app.use('/url', UrlRoute)
app.listen(8001, () => {
    console.log("Server started at port: 8001");
});