# Architecture

## Objectif

`teltonika-codec` convertit le flux binaire d'un traceur Teltonika en objets
TypeScript exploitables (et inversement), tout en restant **zéro dépendance** et
utilisable aussi bien comme bibliothèque bas niveau que comme `Transform` Node.

## Principes

1. **Architecture en couches, dépendances dirigées vers le bas.** Une couche ne
   connaît que les couches en dessous d'elle. Le modèle de domaine ne dépend de
   rien.
2. **Séparation lecture binaire / logique protocole.** `BinaryReader` /
   `BinaryWriter` ne connaissent pas Teltonika ; les codecs ne manipulent jamais
   d'offsets bruts directement.
3. **Open/Closed via registre.** De nouveaux codecs s'ajoutent en les
   enregistrant dans `CodecRegistry`, sans modifier le décodeur.
4. **Template Method pour les codecs.** `AbstractAvlCodec` tient l'algorithme
   commun (header, boucle d'enregistrements, contrôle de cohérence) ; les
   sous-classes ne redéfinissent que les variations (`readRecord`, `readIoBlock`,
   `writeRecord`).
5. **Erreurs typées, jamais de crash.** Toute entrée malformée produit une
   sous-classe de `TeltonikaError` (voir [class-diagrams.md](./class-diagrams.md)).

## Couches

```mermaid
flowchart TB
    subgraph L3["Transport / Framing"]
        Transform[TeltonikaTransform]
        Decoder[TeltonikaStreamDecoder]
        Frames[Frame / ImeiFrame / AvlFrame]
        Udp[UdpPacketParser / UdpPacket]
        Encoder[Encoder]
    end
    subgraph L2["Codecs"]
        Registry[CodecRegistry]
        Codec[Codec / AbstractAvlCodec]
        Impls[Codec8 / Codec8E / Codec16]
    end
    subgraph L1["Modèle de domaine"]
        Model[AvlPacket / AvlRecord / GpsElement / IoElement / Priority]
    end
    subgraph L0["Primitives binaires"]
        IO[BinaryReader / BinaryWriter]
        Crc[Crc16]
    end
    subgraph X["Transverses"]
        Errors[errors]
        Dict[IoDictionary]
    end

    L3 --> L2
    L3 --> L0
    L2 --> L1
    L2 --> L0
    Dict --> L1
    L3 -. lève .-> Errors
    L2 -. lève .-> Errors
```

### Correspondance couche ⇄ fichiers

| Couche | Fichiers |
| --- | --- |
| L0 — Primitives binaires | `src/io/binary-reader.ts`, `src/io/binary-writer.ts`, `src/crc16.ts` |
| L1 — Modèle de domaine | `src/model/*.ts` |
| L2 — Codecs | `src/codec/*.ts` |
| L3 — Transport / framing | `src/decoder/*.ts`, `src/udp/*.ts`, `src/encoder.ts`, `src/frame/frame.ts` |
| Transverses | `src/errors.ts`, `src/io-dictionary/io-dictionary.ts` |

## Flux de données

### Décodage TCP (flux incrémental)

Le serveur reçoit d'abord un handshake IMEI, puis des paquets de données AVL. Le
décodeur bufferise les octets et n'émet une `Frame` que lorsqu'une trame complète
est disponible — il gère donc les chunks TCP fragmentés.

```mermaid
sequenceDiagram
    participant Net as Socket TCP
    participant T as TeltonikaTransform
    participant D as TeltonikaStreamDecoder
    participant R as CodecRegistry
    participant C as Codec (8/8E/16)
    participant E as Encoder

    Net->>T: chunk: Buffer
    T->>D: push(chunk)
    alt état AWAITING_IMEI
        D->>D: tryReadImei()
        D-->>T: ImeiFrame
        T->>E: buildImeiAck(ok)
        E-->>Net: 0x01 / 0x00
    else état AWAITING_DATA
        D->>D: tryReadAvl()
        D->>R: get(codecId)
        R-->>D: Codec
        D->>C: decode(data)
        C-->>D: AvlPacket
        D-->>T: AvlFrame(packet, ackCount)
        T->>E: buildAvlAck(ackCount)
        E-->>Net: UInt32 BE
    end
```

### Décodage UDP (sans état)

Un datagramme UDP est autonome (en-tête + IMEI + données AVL) : pas de machine à
états, `UdpPacketParser.parse` renvoie directement un `UdpPacket`.

```mermaid
flowchart LR
    DG[datagram: Buffer] --> P[UdpPacketParser.parse]
    P --> RG[CodecRegistry.get]
    RG --> CD[Codec.decode]
    CD --> UP[UdpPacket + AvlPacket]
    P -. produit .-> ACK[Encoder.buildUdpAck]
```

### Encodage

```mermaid
flowchart LR
    AP[AvlPacket] --> C[Codec.encode]
    C --> W[BinaryWriter]
    W --> B[Buffer]
```

## Contrôles d'intégrité

- **CRC-16/IBM** (`Crc16.ibm`) valide chaque trame AVL TCP → `CrcMismatchError`.
- **Compteur d'enregistrements** : l'octet de tête et l'octet de queue doivent
  concorder (`checkRecordCount`) → `RecordCountMismatchError`.
- **Codec inconnu** → `UnsupportedCodecError`.
- **Longueur / offset incohérents** → `MalformedPacketError`.

## Extensibilité

Ajouter un nouveau codec :

1. Créer `src/codec/codecXX.ts` étendant `AbstractAvlCodec`.
2. Ajouter sa valeur à l'enum `CodecId`.
3. L'enregistrer dans `CodecRegistry.withDefaults()`.

Aucun autre fichier (décodeur, transform, UDP) n'a besoin d'être modifié.
