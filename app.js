//Core Module
const path = require("path");

//External Module
const express = require("express");
const session = require(`express-session`);
const MongoDBStore = require(`connect-mongodb-session`)(session);
const DB_PATH =
  "mongodb+srv://airbnb_db:airbnb_db@airbnbcluster.xlsdb3d.mongodb.net/airbnb?appName=airbnbCluster";

//Local Module
const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const authRouter = require("./routes/authRouter");

const errorController = require("../controllers/error");

const rootDir = require("./utils/pathUtil");

const { default: mongoose } = require("mongoose");

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");

const store = new MongoDBStore({
  uri: DB_PATH,
  collection: `sessions`,
});

app.use((req, res, next) => {
  console.log(req.url, req.method);
  next();
});

//Body Parsing directly using express instead of using bodyParser to put it into req.body directly
app.use(express.urlencoded());

app.use(
  session({
    secret: "airbnb secret",
    resave: false,
    saveUninitialized: true,
    store: store,
  })
);

app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn;
  next();
});

app.use(storeRouter);
//OR
app.use("/host", (req, res, next) => {
  if (req.isLoggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
});
app.use("/host", hostRouter);

app.use(authRouter);

app.use(express.static(path.join(rootDir, "public")));

app.use(errorController.get404);

const PORT = 5000;

mongoose
  .connect(DB_PATH)
  .then(() => {
    console.log("Connected to mongoose");
    app.listen(PORT, () => {
      console.log(`Server running on address http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error while connecting mongoose", err);
  });
