const express = require("express");
const path = require("path");
const { connectToMongoDB } = require("./connect");
const urlRoute = require("./routes/url");
const URL = require("./models/url");
const staticRoute = require("./routes/staticRouter");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

connectToMongoDB("mongodb://127.0.0.1:27017/short-url")
  .then(() => console.log("connected to mongoDB"))
  .catch((err) => console.log(err));

app.use(express.json());
app.use(express.urlencoded({extended:false}))
app.use("/url", urlRoute);
app.use("/", staticRoute);

app.get("/:shortId", async (req, res) => {
  const shortId = req.params.shortId;
  const entry = await URL.findOneAndUpdate(
    {
      shortId,
    },
    {
      $push: {
        visitHistory: {
          timestamp: Date.now(),
        },
      },
    },
  );
  if(!entry)
    return res.status(404).send("short ulr not found");

  res.redirect(entry.redirectURL);
});

app.listen(8080, () => console.log("listening to port 8080"));
