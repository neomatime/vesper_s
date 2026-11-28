# @vesper-s/config

Shared development configuration for every VESPER S workspace.

| Export                                         | Use                                                        |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `@vesper-s/config/tsconfig/base.json`          | Strict TypeScript defaults                                 |
| `@vesper-s/config/tsconfig/library.json`       | Compiled ESM shared packages (`src/` → `dist/`)            |
| `@vesper-s/config/tsconfig/react-library.json` | Compiled React component packages                          |
| `@vesper-s/config/tsconfig/nextjs.json`        | Next.js applications                                       |
| `@vesper-s/config/eslint/base`                 | ESLint flat config for TypeScript packages and the API     |
| `@vesper-s/config/eslint/next`                 | ESLint flat config for Next.js applications                |
| `@vesper-s/config/prettier`                    | Prettier options (mirrored by the root `.prettierrc.json`) |

The mobile app uses `eslint-config-expo` and `expo/tsconfig.base`, because Expo
maintains those for its SDK version.
