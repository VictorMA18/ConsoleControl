// Datos iniciales. Las tarifas son las de docs/architecture/tarifario.md (T12). Montos en
// céntimos: 350 = S/ 3.50. Los id son UUID fijos para que el mismo registro tenga el mismo id
// en todos los dispositivos.

import type { NewConsole, NewController, NewRate } from './schema';
import type { ConsoleType } from './schema/enums';

// Mandos de cada consola. PS5 y Switch tienen 6 porque se alquilan a grupos grandes, que es
// donde aplica el descuento desde el 4.º mando (T12).
export const CONTROLLERS_BY_CONSOLE_TYPE: Record<ConsoleType, number> = {
  ps3: 4,
  ps4: 4,
  ps5: 6,
  xbox: 4,
  switch: 6,
};

export const seedConsoles: NewConsole[] = [
  { id: '2c26a7b0-b208-44c7-b905-8de14c44db65', name: 'MAQ #1', consoleType: 'ps3' },
  { id: '9be9a615-3d18-4f92-a2fe-bfef68268278', name: 'MAQ #2', consoleType: 'ps4' },
  { id: '551f976b-9f52-4e32-9db4-a2c938431f4f', name: 'MAQ #3', consoleType: 'ps5' },
  { id: '95bce93b-3e0a-401d-b7a6-65ae769ece61', name: 'MAQ #4', consoleType: 'xbox' },
  { id: 'fb64a232-3044-4929-99c9-8a0c7203cdac', name: 'MAQ #5', consoleType: 'switch' },
  // Fase 4: dos máquinas más por tipo (MAQ #6 a #15). La migración 0016 las agrega a los celulares
  // ya instalados con estos mismos id.
  { id: '41b25f92-7295-4cf8-80db-afb4d75ecea9', name: 'MAQ #6', consoleType: 'ps3' },
  { id: '5702351b-f787-4f53-b07f-18bc8bc743d9', name: 'MAQ #7', consoleType: 'ps3' },
  { id: '83938bdf-45c4-46ee-abf0-2089658e9349', name: 'MAQ #8', consoleType: 'ps4' },
  { id: 'c8df7a3e-db1c-4138-a00c-9cc07864534a', name: 'MAQ #9', consoleType: 'ps4' },
  { id: 'b13e61a7-0ae6-4b7f-a415-479b416d2350', name: 'MAQ #10', consoleType: 'ps5' },
  { id: '66307d46-a1cd-4b2f-b280-216711eb61ce', name: 'MAQ #11', consoleType: 'ps5' },
  { id: '91a6a7cf-9837-48b7-ad7e-5504f6de8694', name: 'MAQ #12', consoleType: 'xbox' },
  { id: '89ec364c-cf64-45f8-a51c-7a523e24d4c2', name: 'MAQ #13', consoleType: 'xbox' },
  { id: 'c3774372-809c-4cad-af8e-ea1971440b69', name: 'MAQ #14', consoleType: 'switch' },
  { id: 'baecfbb3-c05b-429d-a41f-aee6523847d0', name: 'MAQ #15', consoleType: 'switch' },
];

export const seedControllers: NewController[] = [
  {
    id: 'f94cc95a-4a4b-48a6-b88d-edfbcf8ddd67',
    consoleId: '2c26a7b0-b208-44c7-b905-8de14c44db65',
    label: 'Mando 1',
  },
  {
    id: '437ce38b-138f-4c95-a643-b50d17cd7654',
    consoleId: '2c26a7b0-b208-44c7-b905-8de14c44db65',
    label: 'Mando 2',
  },
  {
    id: '15a1f523-3809-4d11-bb31-72b5f717888a',
    consoleId: '2c26a7b0-b208-44c7-b905-8de14c44db65',
    label: 'Mando 3',
  },
  {
    id: '5d454108-6993-4c8c-b811-e705402905ee',
    consoleId: '2c26a7b0-b208-44c7-b905-8de14c44db65',
    label: 'Mando 4',
  },
  {
    id: '2c2bd3c7-3c13-4112-80f0-ff97e1743649',
    consoleId: '9be9a615-3d18-4f92-a2fe-bfef68268278',
    label: 'Mando 1',
  },
  {
    id: '59dc9cd5-bf3c-4286-b7b0-cadfc2f718e3',
    consoleId: '9be9a615-3d18-4f92-a2fe-bfef68268278',
    label: 'Mando 2',
  },
  {
    id: '92a9aa26-f0b8-40cd-b11d-3c150695362b',
    consoleId: '9be9a615-3d18-4f92-a2fe-bfef68268278',
    label: 'Mando 3',
  },
  {
    id: '35e597c6-b1d0-4b7d-bb06-2e9248e74e34',
    consoleId: '9be9a615-3d18-4f92-a2fe-bfef68268278',
    label: 'Mando 4',
  },
  {
    id: 'dba6c4fd-1951-4c3e-a235-0deef5260576',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 1',
  },
  {
    id: '4f400f74-6d5f-4794-a64d-a8ab01944fd6',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 2',
  },
  {
    id: '5cae3c53-9e2a-46f9-ab4a-b4544544c90b',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 3',
  },
  {
    id: '754d90a9-9afb-4a46-9d0c-c32cfe916678',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 4',
  },
  {
    id: 'd38c7046-aeab-4159-814d-fe3aa0e951ac',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 5',
  },
  {
    id: 'f31160fd-d525-4245-98bc-95f17eac34dd',
    consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f',
    label: 'Mando 6',
  },
  {
    id: 'f118a786-e2d1-4c94-ba4d-15308fbfffb0',
    consoleId: '95bce93b-3e0a-401d-b7a6-65ae769ece61',
    label: 'Mando 1',
  },
  {
    id: '96a2f881-9779-439c-93d4-c1bb73ba967f',
    consoleId: '95bce93b-3e0a-401d-b7a6-65ae769ece61',
    label: 'Mando 2',
  },
  {
    id: '98b1a19a-1d77-4186-a6a7-4b631742d8ae',
    consoleId: '95bce93b-3e0a-401d-b7a6-65ae769ece61',
    label: 'Mando 3',
  },
  {
    id: '1837c33f-ddb3-4cfd-b8e2-d8d566d85fc7',
    consoleId: '95bce93b-3e0a-401d-b7a6-65ae769ece61',
    label: 'Mando 4',
  },
  {
    id: '2e1193fc-20b0-400c-b6bf-ba0345ff9992',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 1',
  },
  {
    id: '45b1439d-9313-4ca4-8b19-58ff31a4dc01',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 2',
  },
  {
    id: '19bc97e8-4e01-4d6d-8ae7-6e135ae2502e',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 3',
  },
  {
    id: '1e9633f8-9ed8-4106-9385-4dc61a81174b',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 4',
  },
  {
    id: 'f065090d-b1e5-4645-86b7-38d2894b58c2',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 5',
  },
  {
    id: '7eacf674-d229-4ade-a606-09469292711b',
    consoleId: 'fb64a232-3044-4929-99c9-8a0c7203cdac',
    label: 'Mando 6',
  },
  {
    id: '5252bbc0-6cf7-469c-b073-2085005fdc67',
    consoleId: '41b25f92-7295-4cf8-80db-afb4d75ecea9',
    label: 'Mando 1',
  },
  {
    id: 'a4ccc932-64ec-4aff-b110-7cb2cfec6ed4',
    consoleId: '41b25f92-7295-4cf8-80db-afb4d75ecea9',
    label: 'Mando 2',
  },
  {
    id: '2af139ea-3f0f-4f9c-9850-1404d948c828',
    consoleId: '41b25f92-7295-4cf8-80db-afb4d75ecea9',
    label: 'Mando 3',
  },
  {
    id: '7cec0e28-eb1a-466f-a683-5c395d99a244',
    consoleId: '41b25f92-7295-4cf8-80db-afb4d75ecea9',
    label: 'Mando 4',
  },
  {
    id: 'ec75a734-93ee-46fa-8639-ee005759879a',
    consoleId: '5702351b-f787-4f53-b07f-18bc8bc743d9',
    label: 'Mando 1',
  },
  {
    id: '57faa6e1-147f-4d1d-b232-457973ab42c8',
    consoleId: '5702351b-f787-4f53-b07f-18bc8bc743d9',
    label: 'Mando 2',
  },
  {
    id: '5d8a1bc8-f2e0-4e9b-8211-daaf43368bd8',
    consoleId: '5702351b-f787-4f53-b07f-18bc8bc743d9',
    label: 'Mando 3',
  },
  {
    id: '476b228e-426a-46b1-960d-d8b9daa853ca',
    consoleId: '5702351b-f787-4f53-b07f-18bc8bc743d9',
    label: 'Mando 4',
  },
  {
    id: '4941c446-5e09-43a4-afa7-7c4af21be1a1',
    consoleId: '83938bdf-45c4-46ee-abf0-2089658e9349',
    label: 'Mando 1',
  },
  {
    id: 'b957b2c4-8ca0-4abb-9f7b-1bad434a339a',
    consoleId: '83938bdf-45c4-46ee-abf0-2089658e9349',
    label: 'Mando 2',
  },
  {
    id: 'c2100150-6bb5-46ef-a22b-b417e058cfb0',
    consoleId: '83938bdf-45c4-46ee-abf0-2089658e9349',
    label: 'Mando 3',
  },
  {
    id: 'ddc2e52d-3263-4836-bcb6-58565bffc6a0',
    consoleId: '83938bdf-45c4-46ee-abf0-2089658e9349',
    label: 'Mando 4',
  },
  {
    id: 'e87f04c2-ba28-475e-a2a1-395c67c03df1',
    consoleId: 'c8df7a3e-db1c-4138-a00c-9cc07864534a',
    label: 'Mando 1',
  },
  {
    id: 'd747893b-b57f-4955-aa8e-4ede5b7ecf5d',
    consoleId: 'c8df7a3e-db1c-4138-a00c-9cc07864534a',
    label: 'Mando 2',
  },
  {
    id: '36b8792b-9ac2-4146-9ed6-54b98a969b43',
    consoleId: 'c8df7a3e-db1c-4138-a00c-9cc07864534a',
    label: 'Mando 3',
  },
  {
    id: 'b0c11251-6303-44dd-a9c5-0e2298bf2497',
    consoleId: 'c8df7a3e-db1c-4138-a00c-9cc07864534a',
    label: 'Mando 4',
  },
  {
    id: '63f66c05-e548-4f8b-9224-66734b909e11',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 1',
  },
  {
    id: '909979fb-158f-4355-b7a4-2937accafe94',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 2',
  },
  {
    id: '351f4704-b51d-45ee-aa96-9d85f44ac694',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 3',
  },
  {
    id: 'afbb8ebf-6bb4-4d96-a618-45c107d33663',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 4',
  },
  {
    id: 'a0c1682e-0185-4c82-add3-6e8956cf5b79',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 5',
  },
  {
    id: '716ce20d-d5e0-4648-b0c1-bde231cd2929',
    consoleId: 'b13e61a7-0ae6-4b7f-a415-479b416d2350',
    label: 'Mando 6',
  },
  {
    id: 'a1f5ad73-23b2-472d-9334-76f89e300904',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 1',
  },
  {
    id: 'be180e08-cc81-4c5a-ad71-c30ea38e0b27',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 2',
  },
  {
    id: 'e23f1989-47cf-4c36-a348-3ee3a014a09a',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 3',
  },
  {
    id: '931d9f44-4732-452e-a205-3455b8a98f43',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 4',
  },
  {
    id: 'd3ff3149-15e2-4f30-94e3-e452ee8ce47d',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 5',
  },
  {
    id: 'a217c4b0-77a7-4ddf-a898-428c92eba8b2',
    consoleId: '66307d46-a1cd-4b2f-b280-216711eb61ce',
    label: 'Mando 6',
  },
  {
    id: '627fd3b5-d048-4512-87bb-4152f9f4415c',
    consoleId: '91a6a7cf-9837-48b7-ad7e-5504f6de8694',
    label: 'Mando 1',
  },
  {
    id: 'b59b8406-5a03-4051-8537-5995886f8f31',
    consoleId: '91a6a7cf-9837-48b7-ad7e-5504f6de8694',
    label: 'Mando 2',
  },
  {
    id: 'e19734dd-494e-4337-b41a-9ae38564201d',
    consoleId: '91a6a7cf-9837-48b7-ad7e-5504f6de8694',
    label: 'Mando 3',
  },
  {
    id: '889f0ae9-48d9-4571-b75b-a2fc2390800e',
    consoleId: '91a6a7cf-9837-48b7-ad7e-5504f6de8694',
    label: 'Mando 4',
  },
  {
    id: '2a5f02df-9597-4fb1-b0c0-91e2b4f24596',
    consoleId: '89ec364c-cf64-45f8-a51c-7a523e24d4c2',
    label: 'Mando 1',
  },
  {
    id: '9732a837-e0d0-4754-badd-3ee7da8f1ca6',
    consoleId: '89ec364c-cf64-45f8-a51c-7a523e24d4c2',
    label: 'Mando 2',
  },
  {
    id: '5347a6b0-c2fd-4c05-aa26-cae6d016ec5f',
    consoleId: '89ec364c-cf64-45f8-a51c-7a523e24d4c2',
    label: 'Mando 3',
  },
  {
    id: 'bff76792-bd09-4495-8d4b-12d58d5991c7',
    consoleId: '89ec364c-cf64-45f8-a51c-7a523e24d4c2',
    label: 'Mando 4',
  },
  {
    id: '8af24883-7239-4d5a-8c78-b9b3ef579627',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 1',
  },
  {
    id: 'c8e675e7-1ad9-4e1f-9298-d9c10b7783f0',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 2',
  },
  {
    id: '69c8f31a-aa22-47b1-8242-bfedc68bc508',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 3',
  },
  {
    id: '3daaa547-5635-4f9b-b9f3-6676cd228d25',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 4',
  },
  {
    id: 'dbfaaf04-bfd0-410f-b4d9-e2f32e5c6dc0',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 5',
  },
  {
    id: '5f130753-7f33-414b-ae13-0b7c0a2f7ba9',
    consoleId: 'c3774372-809c-4cad-af8e-ea1971440b69',
    label: 'Mando 6',
  },
  {
    id: '7fcd2c5a-095b-4663-83e0-a02a951c555d',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 1',
  },
  {
    id: '7063da4e-86f7-4640-a7a6-de29575cf62e',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 2',
  },
  {
    id: '55390e0a-8352-42af-aba4-ad084f17b501',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 3',
  },
  {
    id: '8962ee7b-9807-460e-8545-cb8b10d1a531',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 4',
  },
  {
    id: '95d6beda-33a9-4f79-bd08-7745f31baee0',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 5',
  },
  {
    id: '32d728aa-585c-486d-9799-ddefbc9985b9',
    consoleId: 'baecfbb3-c05b-429d-a41f-aee6523847d0',
    label: 'Mando 6',
  },
];

// DATOS DE EJEMPLO, REEMPLAZAR POR EL CATÁLOGO REAL (HU-016). No son el inventario de juegos del
// local: solo sirven para probar el buscador. consoleIds son consolas de seedConsoles. Cada juego
// está en todas las consolas de sus tipos.
// Id de todas las consolas de los tipos dados, en el orden de seedConsoles.
const ofTypes = (...types: ConsoleType[]): string[] =>
  seedConsoles.filter((c) => types.includes(c.consoleType)).map((c) => c.id as string);

export const seedGames: { id: string; name: string; consoleIds: string[] }[] = [
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c01',
    name: 'EA Sports FC 25',
    consoleIds: ofTypes('ps4', 'ps5', 'xbox'),
  },
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c02',
    name: 'Mortal Kombat 1',
    consoleIds: ofTypes('ps5', 'xbox'),
  },
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c03',
    name: 'God of War Ragnarök',
    consoleIds: ofTypes('ps4', 'ps5'),
  },
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c04',
    name: 'Forza Horizon 5',
    consoleIds: ofTypes('xbox'),
  },
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c05',
    name: 'Mario Kart 8 Deluxe',
    consoleIds: ofTypes('switch'),
  },
  {
    id: 'a1d0c3f2-5b1e-4c7a-9f10-2d3e4b5a6c06',
    name: 'Pokémon Escarlata',
    consoleIds: ofTypes('switch'),
  },
  {
    id: '6b95fa56-ec65-4fca-b1c0-02a856350411',
    name: 'Grand Theft Auto V',
    consoleIds: ofTypes('ps3', 'ps4', 'ps5', 'xbox'),
  },
  {
    id: 'f32783e1-6b29-47f5-bada-bde377762ff8',
    name: 'Minecraft',
    consoleIds: ofTypes('ps3', 'ps4', 'ps5', 'xbox', 'switch'),
  },
  {
    id: '8af8601a-b236-49c6-ad56-099767637c0d',
    name: 'Fortnite',
    consoleIds: ofTypes('ps4', 'ps5', 'xbox', 'switch'),
  },
  {
    id: '43aaa890-4287-48ad-a087-5fb610e7cfad',
    name: 'Tekken 8',
    consoleIds: ofTypes('ps5', 'xbox'),
  },
  {
    id: '58d87444-948d-4f84-a1af-1a510a4c473e',
    name: 'Gran Turismo 7',
    consoleIds: ofTypes('ps4', 'ps5'),
  },
  {
    id: '805b3ca6-82c9-43e2-9eb3-d2ef8b2d58b1',
    name: 'Marvel’s Spider-Man 2',
    consoleIds: ofTypes('ps5'),
  },
  {
    id: '7ce38fbd-cc01-4842-9ef9-50c34f738258',
    name: 'Call of Duty: Modern Warfare III',
    consoleIds: ofTypes('ps4', 'ps5', 'xbox'),
  },
  {
    id: '7c72bea9-ad14-4257-94d0-86917dd54e5d',
    name: 'Halo Infinite',
    consoleIds: ofTypes('xbox'),
  },
  {
    id: '20970012-5dc3-4ab5-bdfe-27edd309bd09',
    name: 'Super Smash Bros. Ultimate',
    consoleIds: ofTypes('switch'),
  },
  {
    id: 'f25b2d1d-7fcd-4d29-8f1d-fb1f412db5a8',
    name: 'Mario Party Superstars',
    consoleIds: ofTypes('switch'),
  },
  {
    id: '6a491a50-46a3-4ce1-a273-c6cda6ae9741',
    name: 'The Legend of Zelda: Breath of the Wild',
    consoleIds: ofTypes('switch'),
  },
  {
    id: '945f4c0a-4d63-48e0-b335-0fee7bd9f9ce',
    name: 'The Last of Us',
    consoleIds: ofTypes('ps3', 'ps4'),
  },
  {
    id: 'babd68db-4924-480d-ba24-3e9039c65d01',
    name: 'Uncharted 4',
    consoleIds: ofTypes('ps4'),
  },
  {
    id: 'af6bff57-8a14-4725-b067-9ae14d86a7d7',
    name: 'Need for Speed Heat',
    consoleIds: ofTypes('ps4', 'xbox'),
  },
];

// priceCents: precio del bloque con un mando.
// extraControllerCents: recargo fijo por cada mando desde el segundo, una vez por sesión (RN-01).
// Desde HU-013 (L24-L27) solo cuenta la fila de 60 minutos: el tiempo sale del precio por hora y
// el recargo es S/ 1.00 en todas las consolas. La migración 0014 aplica ese cambio en celulares ya
// instalados.
export const seedRates: NewRate[] = [
  {
    id: '9c30d8b8-ca6a-489e-b4e9-7afa2ba72753',
    consoleType: 'ps3',
    blockMinutes: 15,
    priceCents: 150,
    extraControllerCents: 100,
  },
  {
    id: '171caaef-a326-4a6e-ab26-b105faf628e4',
    consoleType: 'ps3',
    blockMinutes: 30,
    priceCents: 250,
    extraControllerCents: 100,
  },
  {
    id: 'fd830f25-dba1-4c6d-98af-2ecd7dad7473',
    consoleType: 'ps3',
    blockMinutes: 45,
    priceCents: 400,
    extraControllerCents: 100,
  },
  {
    id: '5a189855-5dbf-43ab-b954-f992d22f36e7',
    consoleType: 'ps3',
    blockMinutes: 60,
    priceCents: 500,
    extraControllerCents: 100,
  },
  {
    id: '8e6fe1d7-3ce7-4bec-8f10-17891b0b7595',
    consoleType: 'ps3',
    blockMinutes: 120,
    priceCents: 900,
    extraControllerCents: 100,
  },
  {
    id: '5c0cbc0c-9a65-46a5-9777-da01eed84eb7',
    consoleType: 'ps4',
    blockMinutes: 15,
    priceCents: 200,
    extraControllerCents: 100,
  },
  {
    id: '5c537156-13fd-4a47-8884-705430fe4fc1',
    consoleType: 'ps4',
    blockMinutes: 30,
    priceCents: 350,
    extraControllerCents: 100,
  },
  {
    id: 'f39b69f8-8b35-4431-a451-cf098bd7a684',
    consoleType: 'ps4',
    blockMinutes: 45,
    priceCents: 550,
    extraControllerCents: 100,
  },
  {
    id: 'ccef4997-bf61-4057-9ec8-1f054373438c',
    consoleType: 'ps4',
    blockMinutes: 60,
    priceCents: 700,
    extraControllerCents: 100,
  },
  {
    id: '05a48985-652c-47d8-95b4-375f7ed8b42f',
    consoleType: 'ps4',
    blockMinutes: 120,
    priceCents: 1300,
    extraControllerCents: 100,
  },
  {
    id: '96dc38a6-cc6f-44b0-bb80-0620ee3eebfd',
    consoleType: 'switch',
    blockMinutes: 15,
    priceCents: 200,
    extraControllerCents: 100,
  },
  {
    id: 'cd822fba-0993-4f97-bd99-7db5efc3c5d5',
    consoleType: 'switch',
    blockMinutes: 30,
    priceCents: 400,
    extraControllerCents: 100,
  },
  {
    id: '9bf1fb38-76be-4b76-bfea-7c62f171e461',
    consoleType: 'switch',
    blockMinutes: 45,
    priceCents: 600,
    extraControllerCents: 100,
  },
  {
    id: '8e425332-7680-46d8-8a0b-313d243a93e6',
    consoleType: 'switch',
    blockMinutes: 60,
    priceCents: 800,
    extraControllerCents: 100,
  },
  {
    id: '9503b6e0-10b1-4191-8e17-eada28ee6500',
    consoleType: 'switch',
    blockMinutes: 120,
    priceCents: 1500,
    extraControllerCents: 100,
  },
  {
    id: '42865978-79b1-4925-9321-1ea52a31bc5d',
    consoleType: 'ps5',
    blockMinutes: 15,
    priceCents: 250,
    extraControllerCents: 100,
  },
  {
    id: '80572c0d-0e46-4057-924d-a234b4aa6011',
    consoleType: 'ps5',
    blockMinutes: 30,
    priceCents: 500,
    extraControllerCents: 100,
  },
  {
    id: '2143695e-6ce9-4928-a5a6-3aa4fdfdbf25',
    consoleType: 'ps5',
    blockMinutes: 45,
    priceCents: 750,
    extraControllerCents: 100,
  },
  {
    id: '2e27c300-67ec-4910-b5e8-f536c3c16333',
    consoleType: 'ps5',
    blockMinutes: 60,
    priceCents: 1000,
    extraControllerCents: 100,
  },
  {
    id: 'b98a8875-353d-4572-bebe-bb047af12d59',
    consoleType: 'ps5',
    blockMinutes: 120,
    priceCents: 1900,
    extraControllerCents: 100,
  },
  {
    id: '268c85d8-b07b-4c83-98da-1ce48bc9b94a',
    consoleType: 'xbox',
    blockMinutes: 15,
    priceCents: 250,
    extraControllerCents: 100,
  },
  {
    id: '9fdcb3a3-9785-4887-8e48-c958b1c5a695',
    consoleType: 'xbox',
    blockMinutes: 30,
    priceCents: 500,
    extraControllerCents: 100,
  },
  {
    id: 'aa5aad3d-af03-494d-bc8d-e39e3743748f',
    consoleType: 'xbox',
    blockMinutes: 45,
    priceCents: 750,
    extraControllerCents: 100,
  },
  {
    id: '58f11c9d-314b-401a-bb60-e8a687e0c81a',
    consoleType: 'xbox',
    blockMinutes: 60,
    priceCents: 1000,
    extraControllerCents: 100,
  },
  {
    id: 'da0b939a-891e-4650-a3c2-6529463e3e28',
    consoleType: 'xbox',
    blockMinutes: 120,
    priceCents: 1900,
    extraControllerCents: 100,
  },
];
