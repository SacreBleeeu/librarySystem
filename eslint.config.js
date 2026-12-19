import tseslint from "typescript-eslint";

export default [
    {
        ignores: ["node_modules/**", "coverage/**", "dist/**"],
    },
    {
        files: ["**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: {
                document: "readonly",
                window: "readonly",
                localStorage: "readonly",
                sessionStorage: "readonly",
                fetch: "readonly",
                URL: "readonly",
                Option: "readonly",
                FormData: "readonly",
                confirm: "readonly",
                setTimeout: "readonly",
                clearTimeout: "readonly",
                console: "readonly",
                process: "readonly",
            },
        },
        rules: {
            "no-unused-vars": "error",
            "no-undef": "error",
            eqeqeq: "error",
        },
    },
    ...tseslint.configs.recommended.map((config) => ({ ...config, files: ["**/*.ts"] })),
];
