# Documentation — teltonika-codec

Codec TypeScript **zéro dépendance** pour le protocole Teltonika (Teltonika Data
Protocol / FMM00A) : Codec 8 / 8E / 16, décodeur TCP incrémental, parseur UDP,
encodeur d'accusés de réception, handshake IMEI et dictionnaire IO.

> Zéro dépendance runtime : le paquet n'utilise que des globals/modules intégrés
> à Node (`Buffer`, `node:stream`). `dependencies` et `peerDependencies` sont vides.

## Sommaire

| Document | Contenu |
| --- | --- |
| [architecture.md](./architecture.md) | Architecture en couches, principes, flux de données (encode/decode, TCP, UDP) |
| [class-diagrams.md](./class-diagrams.md) | Diagrammes de classes Mermaid (3 vues : transport, codecs, domaine) |

## Démarrage rapide des concepts

- **Couche binaire** (`BinaryReader`, `BinaryWriter`, `Crc16`) : lecture/écriture
  big-endian sans connaissance du domaine.
- **Modèle de domaine** (`AvlPacket`, `AvlRecord`, `GpsElement`, `IoElement`) :
  structures pures, sans logique de transport.
- **Codecs** (`Codec`, `AbstractAvlCodec`, `Codec8/8E/16`, `CodecRegistry`) :
  traduisent octets ⇄ modèle de domaine.
- **Transport / framing** (`TeltonikaStreamDecoder`, `TeltonikaTransform`,
  `UdpPacketParser`, `Encoder`, `Frame`) : gèrent le flux TCP/UDP et les ACK.
- **Transverses** : `errors` (hiérarchie typée) et `IoDictionary` (résolution des
  identifiants IO).
