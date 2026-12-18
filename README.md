# Bulk IBAN checksum validator

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jaganrompa699-design/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jaganrompa699-design/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A Node.js 22 program that validates bulk IBAN lines in one pass over the input bytes: a 256-entry table maps each byte to its mod-97 value, spaces are skipped and lower case folded as they come, the remainder is carried over the rearranged number and reduced only when it grows large, and a line whose pattern breaks is skipped to its newline at once.

Standard library only, deterministic, no network.
