import { body } from "express-validator";

const NO_ANGLE_BRACKETS = /^[^<>]*$/;
const NEPALI_MOBILE = /^(\+977)?9[678]\d{8}$/;

const emailRule = body("email")
  .exists({ values: "falsy" })
  .withMessage("Email is required")
  .bail()
  .isString()
  .withMessage("Email must be text")
  .bail()
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage("Enter a valid email address")
  .isLength({ max: 254 })
  .withMessage("Email is too long");

export const registerRules = [
  body("name")
    .exists({ values: "falsy" })
    .withMessage("Name is required")
    .bail()
    .isString()
    .withMessage("Name must be text")
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be 2 to 60 characters")
    .matches(NO_ANGLE_BRACKETS)
    .withMessage("Name cannot contain < or >"),

  emailRule,

  body("password")
    .exists({ values: "falsy" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be text")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password is too long")
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain a letter")
    .matches(/\d/)
    .withMessage("Password must contain a number"),

  body("phone")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Phone must be text")
    .bail()
    .trim()
    .matches(NEPALI_MOBILE)
    .withMessage("Enter a valid Nepali mobile number"),
];

export const loginRules = [
  emailRule,
  body("password")
    .exists({ values: "falsy" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be text"),
];
