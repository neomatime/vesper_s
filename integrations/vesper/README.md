# integrations/vesper

Future integration boundary between VESPER S and the wider VESPER family
(**VESPER Mining Operations** and **VESPER Trade**). VESPER S is a separate, standalone product;
**no integration exists or is planned for this phase.**

| Folder       | Purpose                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| `contracts/` | Versioned, product-neutral data contracts (e.g. work-order or equipment events) agreed between products |
| `adapters/`  | VESPER S-side adapters that translate those contracts to and from VESPER S domain types                 |

Principles when this is picked up:

- VESPER S never reads another product's database; exchange happens through contracts only.
- Integration is opt-in per organisation and must respect organisation-level isolation.
- Contracts are owned jointly and versioned independently of either product.
