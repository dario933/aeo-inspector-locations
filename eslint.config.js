import parser from "@typescript-eslint/parser"
import reactHooks from "eslint-plugin-react-hooks"

export default [
  {
    ...reactHooks.configs.flat.recommended,
    files: ["components/**/*.tsx", "examples/**/*.tsx"],
    languageOptions: { parser },
  },
]
