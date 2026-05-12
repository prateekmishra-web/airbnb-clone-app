const { validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcrypt");

exports.getLogin = (req, res, next) => {
  res.render(`auth/login`, {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: false,
  });
};

bcrypt
  .hash(password, 12)
  .then((hashedPassword) => {
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userType,
    });
    return user.save();
  })

  .then(() => {
    res.redirect("/login");
  })
  .catch((err) => {
    return res.status(422).render("auth/signup", {
      pageTitle: "SignUp",
      currentPage: "signup",
      isLoggedIn: false,
      errors: [err.message],
      oldInput: { firstName, lastName, email, password, userType },
    });
  });

exports.postLogin = (req, res, next) => {
  console.log(req.body);
  // res.cookie("isLoggedIn", true);
  req.session.isLoggedIn = true;
  res.redirect("/");
};

exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};

exports.getSignUp = (req, res, next) => {
  res.render(`auth/signup`, {
    pageTitle: "SignUp",
    currentPage: "SignUp",
    isLoggedIn: false,
    errors: [],
    oldInput: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      userType: "",
    },
  });
};

exports.postSignUp = [
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name should be atleast 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First Name should contain only alphabests"),

  check("lastName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Last Name should be atleast 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Last Name should contain only alphabests"),

  check("email")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 8 })
    .withMessage("Password should be atleast 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Password should contain one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password should contain one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain atleast one number")
    .matches(/[!@#$%&*]/)
    .withMessage("Password should contain one special character")
    .trim(),

  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value != req.body.password) {
        throw new Error("Passwords donot match");
      }
      return true;
    }),

  check("userType")
    .notEmpty()
    .withMessage("Please select a user type")
    .isIn(["guest", "host"])
    .withMessage("Invalid user type"),

  check("terms")
    .notEmpty()
    .WithMessage("Please accept terms and conditions")
    .custom((value, { req }) => {
      if (value !== "on") {
        throw new Error("Please accept the terms and conditions");
      }
      return true;
    }),

  (req, res, next) => {
    const { firstName, lastName, email, password, userType } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return (
        res.status(422),
        render("auth/signup", {
          pageTitle: "SignUp",
          currentPage: "signup",
          isLoggedIn: false,

          errors: errors.array().map((err) => err.msg),
          oldInput: { firstName, lastName, email, password, userType },
        })
      );
      res.redirect("/login");
    }
  },
];
