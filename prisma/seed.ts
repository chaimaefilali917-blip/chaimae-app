import { PrismaClient } from "../lib/generated/prisma";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ----- Wipe -----
  await db.auditLog.deleteMany();
  await db.intervention.deleteMany();
  await db.escalation.deleteMany();
  await db.ticket.deleteMany();
  await db.equipment.deleteMany();
  await db.client.deleteMany();
  await db.errorCode.deleteMany();
  await db.user.deleteMany();
  await db.slaRule.deleteMany();

  // ----- SLA rules -----
  await db.slaRule.createMany({
    data: [
      { level: "N1", maxMinutes: 60, autoEscalate: true },
      { level: "N2", maxMinutes: 240, autoEscalate: true },
      { level: "N3", maxMinutes: 1440, autoEscalate: false },
    ],
  });

  // ----- Users -----
  const hash = (pw: string) => bcrypt.hashSync(pw, 10);
  const users = await Promise.all([
    db.user.create({ data: { name: "Sara N1", email: "n1@isolab.ma",         passwordHash: hash("demo"), role: "N1" } }),
    db.user.create({ data: { name: "Karim N2", email: "n2@isolab.ma",        passwordHash: hash("demo"), role: "N2" } }),
    db.user.create({ data: { name: "Mindray N3", email: "n3@isolab.ma",      passwordHash: hash("demo"), role: "N3" } }),
    db.user.create({ data: { name: "Chaimae Superviseur", email: "superviseur@isolab.ma", passwordHash: hash("demo"), role: "SUPERVISOR" } }),
    db.user.create({ data: { name: "Youssef Tech", email: "tech@isolab.ma",  passwordHash: hash("demo"), role: "FIELD_TECH" } }),
  ]);
  const [n1, n2, _n3, _sup, tech] = users;

  // ----- Clients -----
  const clients = await Promise.all([
    db.client.create({ data: {
      name: "Labo Atlas Fès", city: "Fès", region: "Fès-Meknès",
      address: "12 Rue Tariq Ibn Ziad, Fès", phone: "+212535600101",
      lat: 34.0331, lng: -5.0003,
    }}),
    db.client.create({ data: {
      name: "Centre Médical Anfa", city: "Casablanca", region: "Casablanca-Settat",
      address: "45 Boulevard Anfa, Casablanca", phone: "+212522994455",
      lat: 33.5928, lng: -7.6192,
    }}),
    db.client.create({ data: {
      name: "Polyclinique Chellah", city: "Rabat", region: "Rabat-Salé-Kénitra",
      address: "8 Avenue Mohammed V, Rabat", phone: "+212537708090",
      lat: 34.0209, lng: -6.8416,
    }}),
    db.client.create({ data: {
      name: "Laboratoire Koutoubia", city: "Marrakech", region: "Marrakech-Safi",
      address: "27 Rue de la Liberté, Guéliz, Marrakech", phone: "+212524431122",
      lat: 31.6295, lng: -7.9811,
    }}),
    db.client.create({ data: {
      name: "Bio-Tanger", city: "Tanger", region: "Tanger-Tétouan-Al Hoceïma",
      address: "5 Avenue Pasteur, Tanger", phone: "+212539930011",
      lat: 35.7595, lng: -5.8340,
    }}),
  ]);

  // ----- Equipment -----
  const equipments = await Promise.all([
    db.equipment.create({ data: {
      serialNumber: "BC6800-MA-0042", model: "BC-6800",
      category: "HEMATO", installedAt: new Date("2024-03-15"),
      firmwareVersion: "2.4.1", clientId: clients[0].id,
    }}),
    db.equipment.create({ data: {
      serialNumber: "BS480-MA-0103", model: "BS-480",
      category: "BIOCHEM", installedAt: new Date("2023-11-02"),
      firmwareVersion: "1.8.0", clientId: clients[1].id,
    }}),
    db.equipment.create({ data: {
      serialNumber: "CL1200-MA-0017", model: "CL-1200",
      category: "IMMUNO", installedAt: new Date("2025-01-20"),
      firmwareVersion: "3.0.2", clientId: clients[2].id,
    }}),
    db.equipment.create({ data: {
      serialNumber: "BC6800-MA-0058", model: "BC-6800",
      category: "HEMATO", installedAt: new Date("2024-08-10"),
      firmwareVersion: "2.4.1", clientId: clients[3].id,
    }}),
    db.equipment.create({ data: {
      serialNumber: "BS480-MA-0205", model: "BS-480",
      category: "BIOCHEM", installedAt: new Date("2025-02-01"),
      firmwareVersion: "1.8.2", clientId: clients[4].id,
    }}),
  ]);

  // ----- Error codes -----
  const errorCodes = [
    { model: "BC-6800", code: "E123", description: "Bouchage de la sonde d'aspiration", severity: "MEDIUM",
      remoteActions: "Lancer le cycle de nettoyage de la sonde\nVérifier le niveau du réactif de nettoyage\nRedémarrer l'automate",
      suspectedParts: "Sonde d'aspiration, joint torique",
      diagnosticTests: "Menu Self-Test 4-2 : test de pression\nMenu 4-5 : test de débit",
      procedureUrl: "", resolutionHint: "REMOTE" },
    { model: "BC-6800", code: "E201", description: "Erreur capteur de température réactif", severity: "HIGH",
      remoteActions: "Vérifier la température ambiante\nRedémarrer le module thermique",
      suspectedParts: "Capteur PT100, carte thermique",
      diagnosticTests: "Menu 5-1 : lecture température en temps réel",
      procedureUrl: "", resolutionHint: "FIELD" },
    { model: "BC-6800", code: "E309", description: "Échec d'amorçage du circuit fluidique", severity: "HIGH",
      remoteActions: "Lancer le cycle d'amorçage manuel\nVérifier les tuyaux pour fuites visibles",
      suspectedParts: "Pompe péristaltique, valves V3/V4",
      diagnosticTests: "Menu 6-2 : test pompe",
      procedureUrl: "", resolutionHint: "FIELD" },
    { model: "BS-480", code: "E101", description: "Calibration biochimie hors plage", severity: "MEDIUM",
      remoteActions: "Relancer la calibration avec un nouveau lot\nVérifier la date d'expiration des calibrateurs",
      suspectedParts: "Lampe halogène, filtres optiques",
      diagnosticTests: "Menu Cal 1-3 : courbe de calibration",
      procedureUrl: "", resolutionHint: "REMOTE" },
    { model: "BS-480", code: "E215", description: "Lampe photométrique faible intensité", severity: "HIGH",
      remoteActions: "Vérifier l'âge de la lampe (durée de vie ~2000h)\nLancer le test d'intensité",
      suspectedParts: "Lampe halogène 12V/20W",
      diagnosticTests: "Menu 3-1 : intensité lumineuse par canal",
      procedureUrl: "", resolutionHint: "FIELD" },
    { model: "BS-480", code: "E330", description: "Erreur communication carte ISE", severity: "CRITICAL",
      remoteActions: "Redémarrer l'automate\nVérifier les connexions ISE",
      suspectedParts: "Module ISE, nappe de communication",
      diagnosticTests: "Menu 7-2 : test de communication ISE",
      procedureUrl: "", resolutionHint: "FIELD" },
    { model: "CL-1200", code: "E050", description: "Niveau réactif insuffisant", severity: "LOW",
      remoteActions: "Recharger le réactif\nLancer le cycle de réinitialisation des niveaux",
      suspectedParts: "—",
      diagnosticTests: "Aucun",
      procedureUrl: "", resolutionHint: "REMOTE" },
    { model: "CL-1200", code: "E180", description: "Erreur incubation 37°C", severity: "HIGH",
      remoteActions: "Vérifier ventilation arrière\nRedémarrer module incubation",
      suspectedParts: "Résistance chauffante, capteur incubation",
      diagnosticTests: "Menu Incub 2-1 : profil thermique",
      procedureUrl: "", resolutionHint: "FIELD" },
    { model: "CL-1200", code: "E260", description: "Échec lecture luminescence", severity: "CRITICAL",
      remoteActions: "Vérifier obscurité chambre PMT\nRedémarrer chaîne mesure",
      suspectedParts: "Tube photomultiplicateur (PMT), carte d'acquisition",
      diagnosticTests: "Menu PMT 1-2 : bruit de fond",
      procedureUrl: "", resolutionHint: "FIELD" },
  ];
  const createdErrors = await Promise.all(
    errorCodes.map((e) => db.errorCode.create({ data: e })),
  );
  const e123 = createdErrors.find((e) => e.code === "E123")!;
  const e215 = createdErrors.find((e) => e.code === "E215")!;
  const e050 = createdErrors.find((e) => e.code === "E050")!;

  // ----- Sample tickets -----
  const t1 = await db.ticket.create({
    data: {
      clientId: clients[0].id,
      equipmentId: equipments[0].id,
      errorCodeId: e123.id,
      freeText: "L'automate refuse d'aspirer le tube. Code E123 affiché à l'écran.",
      priority: "HIGH",
      currentLevel: "N2",
      status: "RESOLVED",
      createdById: n1.id,
      assignedToId: n2.id,
      openedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      resolvedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      slaDeadline: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
    },
  });
  await db.escalation.create({
    data: {
      ticketId: t1.id, fromLevel: "N1", toLevel: "N2",
      reason: "Cycle de nettoyage inefficace après 2 essais",
      byUserId: n1.id, automatic: false,
    },
  });
  await db.intervention.create({
    data: {
      ticketId: t1.id, technicianId: tech.id,
      actions: "Remplacement de la sonde d'aspiration et du joint torique. Test OK.",
      partsUsed: "Sonde d'aspiration ref. SP-6800-A, joint torique JT-12",
      type: "ONSITE",
    },
  });

  const t2 = await db.ticket.create({
    data: {
      clientId: clients[4].id,
      equipmentId: equipments[4].id,
      errorCodeId: e215.id,
      freeText: "Calibration impossible depuis ce matin. Erreur E215.",
      priority: "HIGH",
      currentLevel: "N1",
      status: "IN_PROGRESS",
      createdById: n1.id,
      openedAt: new Date(Date.now() - 30 * 60 * 1000),
      slaDeadline: new Date(Date.now() + 30 * 60 * 1000),
    },
  });

  const _t3 = await db.ticket.create({
    data: {
      clientId: clients[2].id,
      equipmentId: equipments[2].id,
      errorCodeId: e050.id,
      freeText: "Alerte niveau réactif sur CL-1200.",
      priority: "LOW",
      currentLevel: "N1",
      status: "NEW",
      createdById: n1.id,
      openedAt: new Date(),
      slaDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000),
    },
  });

  await db.auditLog.createMany({
    data: [
      { ticketId: t1.id, userId: n1.id, action: "CREATED" },
      { ticketId: t1.id, userId: n1.id, action: "ESCALATED_TO_N2" },
      { ticketId: t1.id, userId: n2.id, action: "RESOLVED" },
      { ticketId: t2.id, userId: n1.id, action: "CREATED" },
    ],
  });

  console.log("Seed completed.");
  console.log("Users created (password = demo):");
  for (const u of users) console.log(` - ${u.email} (${u.role})`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
