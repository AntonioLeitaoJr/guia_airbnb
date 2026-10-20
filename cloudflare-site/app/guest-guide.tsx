"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  CalendarDays,
  Camera,
  CarFront,
  Check,
  Clock3,
  X,
  Footprints,
  Languages,
  MapPinned,
  MessageCircle,
  Send,
  ShieldCheck,
  Star,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";
import { EventsSection } from "./events-section";
import { PropertyShowcase } from "./property-showcase";

type Language = "pt" | "en" | "es" | "nl" | "fr";

const copy = {
  pt: {
    language: "Idioma",
    nav: ["Início", "Guia", "Fotos", "Estadia", "Mapa", "Eventos", "Avaliação"],
    eyebrow: "Seu guia digital em Belém",
    photoEyebrow: "Torre Evidence / Belém",
    title: "O 904 é só o começo.",
    intro: "Explore a Torre Evidence.",
    discovery: "Descubra durante sua estadia",
    highlights: ["Piscina", "Academia 24h", "Pista de cooper", "Vista da cidade"],
    highlightDetails: ["Aproveite o lazer", "Treine no seu horário", "Na cobertura", "Na cobertura"],
    address: "Nazaré · Belém, Pará",
    wifi: "Wi-Fi",
    network: "Rede",
    wifiPrivate: "A senha é informada diretamente ao hóspede no check-in.",
    checkin: "Check-in",
    checkinValue: "A partir das 14h",
    checkout: "Check-out",
    checkoutValue: "Até as 11h",
    emergency: "Precisa de ajuda?",
    emergencyText: "Fale diretamente com o anfitrião por WhatsApp ou ligação.",
    whatsapp: "Chamar no WhatsApp",
    guideEyebrow: "Tudo no lugar certo",
    guideTitle: "Guia do apartamento e do condomínio",
    guideIntro: "Consulte horários, regras e instruções práticas sem precisar procurar em mensagens antigas.",
    guide: {
      lounge: "Lazer · Andar lounge",
      loungeAccess: "Lazer: aperte o botão L no elevador.",
      loungeItems: [
        "Piscina, hidromassagem e sauna: das 8h às 18h. Para hidro e sauna, solicite na portaria.",
        "Academia: 24 horas. Controles do ar-condicionado e da TV ficam na portaria.",
        "Playground e quadra infantil de futebol/basquete: 24 horas. À noite, peça ao porteiro para ligar as luzes da quadra.",
        "Sala de reuniões, churrasqueira, salão de festas e espaço gourmet são pagos à parte e devem ser reservados com o anfitrião.",
      ],
      parking: "Estacionamento · G1",
      parkingAccess: "Estacionamento: aperte o botão G1 no elevador.",
      parkingItems: [
        "Use a vaga 63.",
        "Não há ponto de recarga para veículo elétrico. O uso das tomadas da garagem é proibido e pode gerar multa.",
      ],
      rooftop: "Cobertura",
      rooftopAccess: "Cobertura: aperte o botão C no elevador.",
      rooftopPhotos: ["Pista de cooper", "Vista da cidade"],
      closePhoto: "Fechar foto",
      rooftopItems: [
        "Pista de cooper na cobertura: das 6h às 18h. Os demais espaços funcionam 24 horas.",
      ],
      laundry: "Lavanderia",
      laundryAccess: "Lavanderia: aperte o botão G3 no elevador.",
      laundryItems: [
        "Lavanderia no G3: aberta 24 horas. Se estiver fechada, solicite a chave na portaria.",
      ],
      stay: "Durante a estadia",
      stayItems: [
        "Silêncio entre 22h e 7h.",
        "Para falar com a portaria, pressione a tecla 1 no interfone.",
        "Desligue o ar-condicionado sempre que sair.",
        "A TV aceita os principais aplicativos de streaming; oferecemos como cortesia os streamings Netflix e Disney. Para os demais, use a sua própria conta.",
        "Visitas precisam de aviso prévio. Pernoite de visitantes tem taxa adicional paga antecipadamente.",
        "Limpeza durante a estadia é opcional e paga diretamente à prestadora.",
      ],
    },
    cityEyebrow: "Perto de tudo",
    cityTitle: "Explore Belém a partir de Nazaré",
    cityIntro: "O apartamento fica em uma região central, com acesso fácil a serviços, gastronomia e aos principais pontos da cidade.",
    openMap: "Abrir rota no Google Maps",
    places: [
      ["Basílica de Nazaré", "Fé, arquitetura e o coração do Círio"],
      ["Museu Emílio Goeldi", "Natureza e ciência amazônica"],
      ["Estação das Docas", "Gastronomia à beira da Baía do Guajará"],
      ["Ver-o-Peso", "Sabores, cores e cultura paraense"],
    ],
    surveyEyebrow: "Sua experiência importa",
    surveyTitle: "Conte como foi sua estadia",
    surveyIntro: "Leva menos de dois minutos e ajuda a tornar cada nova hospedagem ainda melhor.",
    enjoyed: "Você gostou da hospedagem?",
    recommend: "Recomendaria o apartamento?",
    yes: "Sim",
    no: "Não",
    booking: "Como você reservou?",
    choose: "Selecione uma opção",
    channels: ["Airbnb", "Booking", "Direto com o anfitrião", "Outro"],
    highlight: "O que você mais gostou?",
    improvement: "O que podemos melhorar?",
    name: "Seu nome ou perfil",
    message: "Mensagem final (opcional)",
    submit: "Enviar avaliação",
    submitting: "Enviando...",
    success: "Obrigado! Sua avaliação foi registrada.",
    error: "Não foi possível enviar agora. Seus dados continuam no formulário; tente novamente.",
    required: "Preencha os campos obrigatórios.",
    privacy: "Usaremos sua resposta apenas para melhorar a hospedagem.",
    footer: "Apartamento 904 · Torre Evidence",
    host: "Contato do anfitrião",
  },
  en: {
    language: "Language",
    nav: ["Home", "Guide", "Photos", "Stay", "Map", "Events", "Review"],
    eyebrow: "Your digital guide to Belém",
    photoEyebrow: "Torre Evidence / Belém",
    title: "904 is just the beginning.",
    intro: "Explore Torre Evidence.",
    discovery: "Discover during your stay",
    highlights: ["Pool", "24-hour gym", "Jogging track", "City views"],
    highlightDetails: ["Enjoy the leisure area", "Train on your schedule", "On the rooftop", "On the rooftop"],
    address: "Nazaré · Belém, Pará",
    wifi: "Wi-Fi",
    network: "Network",
    wifiPrivate: "The password is shared directly with guests at check-in.",
    checkin: "Check-in",
    checkinValue: "From 2 PM",
    checkout: "Check-out",
    checkoutValue: "By 11 AM",
    emergency: "Need help?",
    emergencyText: "Contact your host directly by WhatsApp or phone.",
    whatsapp: "Open WhatsApp",
    guideEyebrow: "Everything in one place",
    guideTitle: "Apartment and condominium guide",
    guideIntro: "Check hours, rules and practical instructions without searching through old messages.",
    guide: {
      lounge: "Leisure · Lounge floor",
      loungeAccess: "Leisure floor: press L in the elevator.",
      loungeItems: [
        "Pool, hot tub and sauna: 8 AM to 6 PM. Ask the front desk for the hot tub and sauna.",
        "Gym: open 24 hours. Air conditioning and TV controls are available at the front desk.",
        "Playground and children's soccer/basketball court: open 24 hours. Ask the doorman to turn on the court lights at night.",
        "Meeting room, barbecue area, party room and gourmet hall are paid separately and must be booked with the host.",
      ],
      parking: "Parking · G1",
      parkingAccess: "Parking: press G1 in the elevator.",
      parkingItems: [
        "Use parking space 63.",
        "There is no EV charger. Using garage outlets is prohibited and may result in a fine.",
      ],
      rooftop: "Rooftop",
      rooftopAccess: "Rooftop: press C in the elevator.",
      rooftopPhotos: ["Jogging track", "City view"],
      closePhoto: "Close photo",
      rooftopItems: [
        "Rooftop jogging track: 6 AM to 6 PM. Other rooftop areas are open 24 hours.",
      ],
      laundry: "Laundry",
      laundryAccess: "Laundry: press G3 in the elevator.",
      laundryItems: [
        "Laundry room on G3: open 24 hours. If locked, ask the front desk for the key.",
      ],
      stay: "During your stay",
      stayItems: [
        "Quiet hours are from 10 PM to 7 AM.",
        "Press 1 on the intercom to reach the front desk.",
        "Turn off the air conditioning whenever you leave.",
        "The TV supports major streaming apps; Netflix and Disney are complimentary. For all others, use your own account.",
        "Visitors require prior notice. Overnight guests incur an additional fee paid in advance.",
        "Cleaning during your stay is optional and paid directly to the service provider.",
      ],
    },
    cityEyebrow: "Close to everything",
    cityTitle: "Explore Belém from Nazaré",
    cityIntro: "The apartment is in a central area with easy access to services, local food and the city's main attractions.",
    openMap: "Open route in Google Maps",
    places: [
      ["Basilica of Nazaré", "Faith, architecture and the heart of Círio"],
      ["Emílio Goeldi Museum", "Amazonian nature and science"],
      ["Estação das Docas", "Food and views by Guajará Bay"],
      ["Ver-o-Peso", "Flavors, colors and Pará culture"],
    ],
    surveyEyebrow: "Your experience matters",
    surveyTitle: "Tell us about your stay",
    surveyIntro: "It takes less than two minutes and helps make every future stay even better.",
    enjoyed: "Did you enjoy your stay?",
    recommend: "Would you recommend the apartment?",
    yes: "Yes",
    no: "No",
    booking: "How did you book?",
    choose: "Choose an option",
    channels: ["Airbnb", "Booking", "Direct with the host", "Other"],
    highlight: "What did you enjoy most?",
    improvement: "What could we improve?",
    name: "Your name or profile",
    message: "Final message (optional)",
    submit: "Send review",
    submitting: "Sending...",
    success: "Thank you! Your review was recorded.",
    error: "We could not send it right now. Your answers remain in the form; please try again.",
    required: "Please complete the required fields.",
    privacy: "We will use your response only to improve the stay.",
    footer: "Apartment 904 · Torre Evidence",
    host: "Host contact",
  },
  es: {
    language: "Idioma",
    nav: ["Inicio", "Guía", "Fotos", "Estancia", "Mapa", "Eventos", "Evaluación"],
    eyebrow: "Tu guía digital en Belém",
    photoEyebrow: "Torre Evidence / Belém",
    title: "El 904 es solo el comienzo.",
    intro: "Explora Torre Evidence.",
    discovery: "Descubre durante tu estancia",
    highlights: ["Piscina", "Gimnasio 24 h", "Pista de correr", "Vista de la ciudad"],
    highlightDetails: ["Disfruta del ocio", "Entrena a tu ritmo", "En la azotea", "En la azotea"],
    address: "Nazaré · Belém, Pará",
    wifi: "Wi-Fi",
    network: "Red",
    wifiPrivate: "La contraseña se comparte directamente con el huésped al hacer el check-in.",
    checkin: "Check-in",
    checkinValue: "Desde las 14:00",
    checkout: "Check-out",
    checkoutValue: "Hasta las 11:00",
    emergency: "¿Necesitas ayuda?",
    emergencyText: "Habla directamente con el anfitrión por WhatsApp o teléfono.",
    whatsapp: "Abrir WhatsApp",
    guideEyebrow: "Todo en un solo lugar",
    guideTitle: "Guía del apartamento y del condominio",
    guideIntro: "Consulta horarios, reglas e instrucciones prácticas sin buscar en mensajes antiguos.",
    guide: {
      lounge: "Ocio · Piso lounge",
      loungeAccess: "Ocio: pulsa el botón L en el ascensor.",
      loungeItems: [
        "Piscina, hidromasaje y sauna: de 8:00 a 18:00. Solicita el hidromasaje y la sauna en recepción.",
        "Gimnasio: abierto 24 horas. Los controles del aire acondicionado y la TV están en recepción.",
        "Parque infantil y cancha infantil de fútbol/baloncesto: abiertos 24 horas. Pide al portero que encienda las luces de la cancha por la noche.",
        "Sala de reuniones, parrilla, salón de fiestas y espacio gourmet se pagan aparte y deben reservarse con el anfitrión.",
      ],
      parking: "Estacionamiento · G1",
      parkingAccess: "Estacionamiento: pulsa el botón G1 en el ascensor.",
      parkingItems: [
        "Utiliza el espacio 63.",
        "No hay cargador para vehículos eléctricos. Usar los enchufes del garaje está prohibido y puede generar una multa.",
      ],
      rooftop: "Azotea",
      rooftopAccess: "Azotea: pulsa el botón C en el ascensor.",
      rooftopPhotos: ["Pista de correr", "Vista de la ciudad"],
      closePhoto: "Cerrar foto",
      rooftopItems: [
        "Pista de correr en la azotea: de 6:00 a 18:00. Las demás áreas están abiertas 24 horas.",
      ],
      laundry: "Lavandería",
      laundryAccess: "Lavandería: pulsa el botón G3 en el ascensor.",
      laundryItems: [
        "Lavandería en G3: abierta 24 horas. Si está cerrada, solicita la llave en recepción.",
      ],
      stay: "Durante la estadía",
      stayItems: [
        "Silencio de 22:00 a 7:00.",
        "Pulsa 1 en el interfono para comunicarte con recepción.",
        "Apaga el aire acondicionado siempre que salgas.",
        "La TV admite las principales aplicaciones de streaming; ofrecemos Netflix y Disney como cortesía. Para las demás, utiliza tu propia cuenta.",
        "Las visitas requieren aviso previo. Las pernoctas tienen una tarifa adicional pagada por adelantado.",
        "La limpieza durante la estadía es opcional y se paga directamente a la prestadora.",
      ],
    },
    cityEyebrow: "Cerca de todo",
    cityTitle: "Explora Belém desde Nazaré",
    cityIntro: "El apartamento está en una zona céntrica, con fácil acceso a servicios, gastronomía y los principales puntos de la ciudad.",
    openMap: "Abrir ruta en Google Maps",
    places: [
      ["Basílica de Nazaré", "Fe, arquitectura y el corazón del Círio"],
      ["Museo Emílio Goeldi", "Naturaleza y ciencia amazónica"],
      ["Estação das Docas", "Gastronomía junto a la Bahía de Guajará"],
      ["Ver-o-Peso", "Sabores, colores y cultura de Pará"],
    ],
    surveyEyebrow: "Tu experiencia importa",
    surveyTitle: "Cuéntanos cómo fue tu estadía",
    surveyIntro: "Toma menos de dos minutos y ayuda a mejorar cada nueva hospedaje.",
    enjoyed: "¿Te gustó la estadía?",
    recommend: "¿Recomendarías el apartamento?",
    yes: "Sí",
    no: "No",
    booking: "¿Cómo hiciste la reserva?",
    choose: "Selecciona una opción",
    channels: ["Airbnb", "Booking", "Directo con el anfitrión", "Otro"],
    highlight: "¿Qué fue lo que más te gustó?",
    improvement: "¿Qué podemos mejorar?",
    name: "Tu nombre o perfil",
    message: "Mensaje final (opcional)",
    submit: "Enviar evaluación",
    submitting: "Enviando...",
    success: "¡Gracias! Tu evaluación fue registrada.",
    error: "No fue posible enviarla ahora. Tus respuestas siguen en el formulario; inténtalo de nuevo.",
    required: "Completa los campos obligatorios.",
    privacy: "Usaremos tu respuesta solo para mejorar la estadía.",
    footer: "Apartamento 904 · Torre Evidence",
    host: "Contacto del anfitrión",
  },
  nl: {
    language: "Taal",
    nav: ["Home", "Gids", "Foto's", "Verblijf", "Kaart", "Agenda", "Review"],
    eyebrow: "Uw digitale gids voor Belém",
    photoEyebrow: "Torre Evidence / Belém",
    title: "904 is pas het begin.",
    intro: "Ontdek Torre Evidence.",
    discovery: "Ontdek dit tijdens uw verblijf",
    highlights: ["Zwembad", "Fitness 24 uur", "Hardloopbaan", "Uitzicht over de stad"],
    highlightDetails: ["Ontspan en geniet", "Sport wanneer u wilt", "Op het dakterras", "Op het dakterras"],
    address: "Nazaré · Belém, Pará",
    wifi: "Wifi",
    network: "Netwerk",
    wifiPrivate: "U ontvangt het wachtwoord rechtstreeks bij het inchecken.",
    checkin: "Inchecken",
    checkinValue: "Vanaf 14.00 uur",
    checkout: "Uitchecken",
    checkoutValue: "Tot 11.00 uur",
    emergency: "Hulp nodig?",
    emergencyText: "Neem rechtstreeks contact op met uw gastheer via WhatsApp of telefoon.",
    whatsapp: "Open WhatsApp",
    guideEyebrow: "Alles op één plek",
    guideTitle: "Gids voor het appartement en het gebouw",
    guideIntro: "Bekijk openingstijden, regels en praktische aanwijzingen zonder oude berichten op te zoeken.",
    guide: {
      lounge: "Recreatie · Loungeverdieping",
      loungeAccess: "Recreatie: druk in de lift op de knop L.",
      loungeItems: [
        "Zwembad, bubbelbad en sauna: van 8.00 tot 18.00 uur. Vraag bij de receptie om toegang tot het bubbelbad en de sauna.",
        "Fitnessruimte: 24 uur per dag geopend. De afstandsbedieningen voor de airconditioning en de tv liggen bij de receptie.",
        "Speeltuin en voetbal-/basketbalveld voor kinderen: 24 uur per dag geopend. Vraag de portier om 's avonds de verlichting van het veld aan te zetten.",
        "Vergaderruimte, barbecueplek, feestzaal en gastronomische ruimte zijn tegen betaling beschikbaar en moeten via de gastheer worden gereserveerd.",
      ],
      parking: "Parkeergarage · G1",
      parkingAccess: "Parkeergarage: druk in de lift op de knop G1.",
      parkingItems: [
        "Gebruik parkeerplaats 63.",
        "Er is geen laadpunt voor elektrische auto's. Het gebruik van stopcontacten in de garage is verboden en kan tot een boete leiden.",
      ],
      rooftop: "Dakterras",
      rooftopAccess: "Dakterras: druk in de lift op de knop C.",
      rooftopPhotos: ["Hardloopbaan", "Uitzicht over de stad"],
      closePhoto: "Foto sluiten",
      rooftopItems: [
        "Hardloopbaan op het dakterras: van 6.00 tot 18.00 uur. De overige ruimtes zijn 24 uur per dag toegankelijk.",
      ],
      laundry: "Wasserette",
      laundryAccess: "Wasserette: druk in de lift op de knop G3.",
      laundryItems: [
        "Wasserette op G3: 24 uur per dag geopend. Vraag bij de receptie om de sleutel als de deur op slot is.",
      ],
      stay: "Tijdens uw verblijf",
      stayItems: [
        "Houd het stil tussen 22.00 en 7.00 uur.",
        "Druk op 1 op de intercom om de receptie te bereiken.",
        "Schakel de airconditioning uit wanneer u vertrekt.",
        "De tv ondersteunt de belangrijkste streamingapps. Netflix en Disney zijn inbegrepen; gebruik voor andere diensten uw eigen account.",
        "Bezoek moet vooraf worden gemeld. Voor gasten die blijven overnachten geldt een toeslag, die vooraf moet worden betaald.",
        "Schoonmaak tijdens uw verblijf is optioneel en betaalt u rechtstreeks aan de schoonmaakdienst.",
      ],
    },
    cityEyebrow: "Alles dichtbij",
    cityTitle: "Ontdek Belém vanuit Nazaré",
    cityIntro: "Het appartement ligt op een centrale locatie, dicht bij voorzieningen, restaurants en de belangrijkste bezienswaardigheden van de stad.",
    openMap: "Route openen in Google Maps",
    places: [
      ["Basílica de Nazaré", "Geloof, architectuur en het hart van de Círio-processie"],
      ["Museu Emílio Goeldi", "Natuur en wetenschap uit het Amazonegebied"],
      ["Estação das Docas", "Eten en uitzicht aan de Baía do Guajará"],
      ["Ver-o-Peso", "Smaken, kleuren en de cultuur van Pará"],
    ],
    surveyEyebrow: "Uw ervaring telt",
    surveyTitle: "Vertel ons over uw verblijf",
    surveyIntro: "Het duurt minder dan twee minuten en helpt ons toekomstige verblijven te verbeteren.",
    enjoyed: "Heeft u genoten van uw verblijf?",
    recommend: "Zou u het appartement aanbevelen?",
    yes: "Ja",
    no: "Nee",
    booking: "Hoe heeft u geboekt?",
    choose: "Kies een optie",
    channels: ["Airbnb", "Booking", "Rechtstreeks bij de gastheer", "Anders"],
    highlight: "Wat vond u het prettigst?",
    improvement: "Wat kunnen we verbeteren?",
    name: "Uw naam of profiel",
    message: "Aanvullend bericht (optioneel)",
    submit: "Beoordeling versturen",
    submitting: "Bezig met versturen...",
    success: "Bedankt! Uw beoordeling is ontvangen.",
    error: "Versturen is nu niet gelukt. Uw antwoorden staan nog in het formulier; probeer het opnieuw.",
    required: "Vul de verplichte velden in.",
    privacy: "We gebruiken uw antwoorden alleen om het verblijf te verbeteren.",
    footer: "Appartement 904 · Torre Evidence",
    host: "Contact met de gastheer",
  },
  fr: {
    language: "Langue",
    nav: ["Accueil", "Guide", "Photos", "Séjour", "Carte", "Agenda", "Avis"],
    eyebrow: "Votre guide numérique à Belém",
    photoEyebrow: "Torre Evidence / Belém",
    title: "Le 904 n’est que le début.",
    intro: "Découvrez la Torre Evidence.",
    discovery: "À découvrir pendant votre séjour",
    highlights: ["Piscine", "Salle de sport 24h/24", "Piste de jogging", "Vue sur la ville"],
    highlightDetails: ["Profitez de la détente", "À votre rythme", "Sur le toit-terrasse", "Sur le toit-terrasse"],
    address: "Nazaré · Belém, Pará",
    wifi: "Wi-Fi",
    network: "Réseau",
    wifiPrivate: "Le mot de passe vous est communiqué directement à votre arrivée.",
    checkin: "Arrivée",
    checkinValue: "À partir de 14 h",
    checkout: "Départ",
    checkoutValue: "Jusqu’à 11 h",
    emergency: "Besoin d’aide ?",
    emergencyText: "Contactez directement votre hôte par WhatsApp ou par téléphone.",
    whatsapp: "Ouvrir WhatsApp",
    guideEyebrow: "Tout au même endroit",
    guideTitle: "Guide de l’appartement et de la résidence",
    guideIntro: "Consultez les horaires, les règles et les conseils pratiques sans avoir à rechercher d’anciens messages.",
    guide: {
      lounge: "Loisirs · Étage lounge",
      loungeAccess: "Espace de loisirs : appuyez sur le bouton L dans l’ascenseur.",
      loungeItems: [
        "Piscine, bain à remous et sauna : de 8 h à 18 h. Pour le bain à remous et le sauna, adressez-vous à l’accueil.",
        "Salle de sport : ouverte 24h/24. Les télécommandes de la climatisation et de la télévision sont disponibles à l’accueil.",
        "Aire de jeux et terrain de football/basket pour enfants : accessibles 24h/24. Le soir, demandez au gardien d’allumer l’éclairage du terrain.",
        "La salle de réunion, l’espace barbecue, la salle de réception et l’espace cuisine pour les repas en groupe sont payants et doivent être réservés auprès de l’hôte.",
      ],
      parking: "Parking · G1",
      parkingAccess: "Parking : appuyez sur le bouton G1 dans l’ascenseur.",
      parkingItems: [
        "Utilisez la place 63.",
        "Il n’y a pas de borne de recharge pour les véhicules électriques. L’utilisation des prises du garage est interdite et peut entraîner une amende.",
      ],
      rooftop: "Toit-terrasse",
      rooftopAccess: "Toit-terrasse : appuyez sur le bouton C dans l’ascenseur.",
      rooftopPhotos: ["Piste de jogging", "Vue sur la ville"],
      closePhoto: "Fermer la photo",
      rooftopItems: [
        "Piste de jogging sur le toit-terrasse : de 6 h à 18 h. Les autres espaces sont accessibles 24h/24.",
      ],
      laundry: "Laverie",
      laundryAccess: "Laverie : appuyez sur le bouton G3 dans l’ascenseur.",
      laundryItems: [
        "Laverie au niveau G3 : ouverte 24h/24. Si elle est fermée à clé, demandez la clé à l’accueil.",
      ],
      stay: "Pendant votre séjour",
      stayItems: [
        "Merci de respecter le calme entre 22 h et 7 h.",
        "Pour joindre l’accueil, appuyez sur la touche 1 de l’interphone.",
        "Éteignez la climatisation chaque fois que vous sortez.",
        "La télévision prend en charge les principales applications de streaming. Netflix et Disney sont offerts ; pour les autres services, utilisez votre propre compte.",
        "Les visites doivent être signalées à l’avance. Si un visiteur passe la nuit, un supplément doit être réglé au préalable.",
        "Le ménage pendant le séjour est facultatif et se règle directement auprès de la personne qui l’effectue.",
      ],
    },
    cityEyebrow: "À proximité de tout",
    cityTitle: "Explorez Belém depuis Nazaré",
    cityIntro: "L’appartement se trouve dans un quartier central, avec un accès facile aux services, aux restaurants et aux principaux sites de la ville.",
    openMap: "Ouvrir l’itinéraire dans Google Maps",
    places: [
      ["Basílica de Nazaré", "Foi, architecture et cœur du Círio"],
      ["Museu Emílio Goeldi", "Nature et sciences de l’Amazonie"],
      ["Estação das Docas", "Gastronomie au bord de la baie du Guajará"],
      ["Ver-o-Peso", "Saveurs, couleurs et culture du Pará"],
    ],
    surveyEyebrow: "Votre expérience compte",
    surveyTitle: "Racontez-nous votre séjour",
    surveyIntro: "Cela prend moins de deux minutes et nous aide à améliorer les prochains séjours.",
    enjoyed: "Avez-vous apprécié votre séjour ?",
    recommend: "Recommanderiez-vous l’appartement ?",
    yes: "Oui",
    no: "Non",
    booking: "Comment avez-vous réservé ?",
    choose: "Choisissez une option",
    channels: ["Airbnb", "Booking", "Directement auprès de l’hôte", "Autre"],
    highlight: "Qu’avez-vous le plus apprécié ?",
    improvement: "Que pouvons-nous améliorer ?",
    name: "Votre nom ou profil",
    message: "Message complémentaire (facultatif)",
    submit: "Envoyer mon avis",
    submitting: "Envoi en cours…",
    success: "Merci ! Votre avis a bien été enregistré.",
    error: "L’envoi n’a pas abouti. Vos réponses sont conservées dans le formulaire ; veuillez réessayer.",
    required: "Veuillez remplir les champs obligatoires.",
    privacy: "Vos réponses serviront uniquement à améliorer les séjours.",
    footer: "Appartement 904 · Torre Evidence",
    host: "Contacter l’hôte",
  },
} as const;

const sectionIds = ["inicio", "guia", "fotos", "estadia", "mapa", "eventos", "avaliacao"];
const placeQueries = ["Basílica de Nazaré Belém", "Museu Emílio Goeldi Belém", "Estação das Docas Belém", "Mercado Ver-o-Peso Belém"];

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <div className="section-heading">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      <p>{intro}</p>
    </div>
  );
}

export function GuestGuide() {
  const [language, setLanguage] = useState<Language>("pt");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openGuideSections, setOpenGuideSections] = useState<string[]>([]);
  const [selectedRooftopPhoto, setSelectedRooftopPhoto] = useState<number | null>(null);
  const photoDialogRef = useRef<HTMLDialogElement>(null);
  const t = copy[language];

  useEffect(() => {
    const requested = new URL(window.location.href).searchParams.get("lang");
    if (requested === "pt" || requested === "en" || requested === "es" || requested === "nl" || requested === "fr") {
      try { window.localStorage.setItem("te904-language", requested); } catch { /* Language selection also works without browser storage. */ }
      setLanguage(requested);
      return;
    }
    let saved: string | null = null;
    try { saved = window.localStorage.getItem("te904-language"); } catch { /* Use the browser language when storage is unavailable. */ }
    if (saved === "pt" || saved === "en" || saved === "es" || saved === "nl" || saved === "fr") {
      setLanguage(saved);
      return;
    }
    const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
    const matched = preferred.map((locale) => locale.toLowerCase().split("-")[0]).find((locale) => locale === "pt" || locale === "en" || locale === "es" || locale === "nl" || locale === "fr");
    if (matched) setLanguage(matched as Language);
  }, []);

  useEffect(() => { document.documentElement.lang = language === "pt" ? "pt-BR" : language; }, [language]);

  function chooseLanguage(value: Language) {
    try { window.localStorage.setItem("te904-language", value); } catch { /* Keep the selection for this visit. */ }
    const url = new URL(window.location.href);
    url.searchParams.set("lang", value);
    window.history.replaceState(null, "", url);
    setLanguage(value);
  }

  useEffect(() => {
    const dialog = photoDialogRef.current;
    if (selectedRooftopPhoto === null || !dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [selectedRooftopPhoto]);

  const guideSections = [
    { value: "lounge", icon: Waves, title: t.guide.lounge, access: t.guide.loungeAccess, items: t.guide.loungeItems },
    { value: "rooftop", icon: Footprints, title: t.guide.rooftop, access: t.guide.rooftopAccess, items: t.guide.rooftopItems },
    { value: "parking", icon: CarFront, title: t.guide.parking, access: t.guide.parkingAccess, items: t.guide.parkingItems },
    { value: "laundry", icon: WashingMachine, title: t.guide.laundry, access: t.guide.laundryAccess, items: t.guide.laundryItems },
    { value: "stay", icon: ShieldCheck, title: t.guide.stay, access: undefined, items: t.guide.stayItems },
  ];
  const mobileNavItems = [
    { icon: ShieldCheck, index: 1 },
    { icon: Camera, index: 2 },
    { icon: BedDouble, index: 3 },
    { icon: MapPinned, index: 4 },
    { icon: CalendarDays, index: 5 },
    { icon: Star, index: 6 },
  ];
  const highlightSections = ["lounge", "lounge", "rooftop", "rooftop"];

  function openHighlight(event: React.MouseEvent<HTMLAnchorElement>, section: string) {
    event.preventDefault();
    flushSync(() => setOpenGuideSections((current) => current.includes(section) ? current : [...current, section]));
    const anchor = `guide-${section}`;
    window.history.replaceState(null, "", `#${anchor}`);
    document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("enjoyedStay") || !data.get("wouldRecommend") || !data.get("bookingChannel") || !String(data.get("guestName") || "").trim()) {
      toast.error(t.required);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ language, ...Object.fromEntries(data.entries()) }),
      });
      if (!response.ok) throw new Error("feedback failed");
      setSubmitted(true);
      form.reset();
      toast.success(t.success);
    } catch {
      toast.error(t.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <Toaster position="top-center" richColors />
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Torre Evidence 904">
          <img className="brand-logo" src="/te904-logo.jpeg" alt="Símbolo TE 904 da Torre Evidence" />
          <span><strong>TORRE EVIDENCE</strong><small>{language === "nl" || language === "fr" ? "APPARTEMENT 904" : "APARTAMENTO 904"}</small></span>
        </a>
        <nav className="desktop-nav" aria-label={language === "fr" ? "Navigation principale" : language === "nl" ? "Hoofdnavigatie" : language === "en" ? "Main navigation" : language === "es" ? "Navegación principal" : "Navegação principal"}>
          {t.nav.map((label, index) => <a key={label} href={`#${sectionIds[index]}`}>{label}</a>)}
        </nav>
        <label className="language-control">
          <Languages aria-hidden="true" />
          <span className="sr-only">{t.language}</span>
          <select value={language} onChange={(event) => chooseLanguage(event.target.value as Language)} aria-label={t.language}>
            <option value="pt">PT</option>
            <option value="en">EN</option>
            <option value="es">ES</option>
            <option value="nl">NL</option>
            <option value="fr">FR</option>
          </select>
        </label>
      </header>

      <section className="hero-discovery" id="inicio">
        <div className="hero-photo">
          <img src="/apartamento/piscina-fachadas-claras.jpg" alt={language === "fr" ? "Piscine de la Torre Evidence à Belém" : language === "pt" ? "Piscina da Torre Evidence em Belém" : language === "en" ? "Torre Evidence pool in Belém" : language === "es" ? "Piscina de Torre Evidence en Belém" : "Zwembad van Torre Evidence in Belém"} />
          <div className="hero-photo-shade" />
          <span className="hero-photo-eyebrow">{t.photoEyebrow}</span>
          <div className="hero-photo-heading"><h1>{t.title}</h1><p>{t.intro}</p></div>
        </div>
        <div className="discovery-panel">
          <h2>{t.discovery}</h2>
          <div className="discovery-list">
            {t.highlights.map((label, index) => (
              <a key={label} href={`#guide-${highlightSections[index]}`} onClick={(event) => openHighlight(event, highlightSections[index])}>
                <span className="discovery-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="discovery-copy"><strong>{label}</strong><small>{t.highlightDetails[index]}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="quick-grid" aria-label={language === "fr" ? "Informations pratiques" : language === "nl" ? "Praktische informatie" : language === "en" ? "Quick information" : language === "es" ? "Información rápida" : "Informações rápidas"}>
        <article className="quick-card wifi-card">
          <div className="quick-icon"><Wifi /></div>
          <div className="quick-copy">
            <span className="card-label">{t.wifi}</span>
            <strong>{t.network}: TE904</strong>
            <p>{t.wifiPrivate}</p>
          </div>
        </article>
        <article className="quick-card time-card">
          <div className="quick-icon"><Clock3 /></div>
          <div><span className="card-label">{t.checkin}</span><strong>{t.checkinValue}</strong></div>
          <div className="time-divider" />
          <div><span className="card-label">{t.checkout}</span><strong>{t.checkoutValue}</strong></div>
        </article>
        <article className="quick-card help-card">
          <div className="quick-icon"><MessageCircle /></div>
          <div><span className="card-label">{t.emergency}</span><p>{t.emergencyText}</p></div>
          <Button asChild className="whatsapp-button"><a href="https://api.whatsapp.com/send?phone=5591988241288">{t.whatsapp}<ArrowUpRight /></a></Button>
        </article>
      </section>

      <section className="content-section guide-section" id="guia">
        <SectionHeading eyebrow={t.guideEyebrow} title={t.guideTitle} intro={t.guideIntro} />
        <div className="guide-layout">
          <div className="guide-aside">
            <div className="guide-aside-icon"><Building2 /></div>
            <p>Torre Evidence</p>
            <strong>Av. Alcindo Cacela, 2304</strong>
            <span>Nazaré · Belém</span>
          </div>
          <Accordion type="multiple" value={openGuideSections} onValueChange={setOpenGuideSections} className="guide-accordion">
            {guideSections.map(({ value, icon: Icon, title, access, items }) => (
              <AccordionItem value={value} key={value} id={`guide-${value}`}>
                <AccordionTrigger><span className="accordion-title"><Icon />{title}</span></AccordionTrigger>
                <AccordionContent>
                  {access && <p className="guide-access">{access}</p>}
                  <ul>{items.map((item) => <li key={item}><Check /> <span>{item}</span></li>)}</ul>
                  {value === "rooftop" && <div className="rooftop-photos">
                    {["cobertura-pista.jpg", "cobertura-vista.jpg"].map((photo, index) => <figure key={photo}>
                      <button type="button" onClick={() => setSelectedRooftopPhoto(index)} aria-label={`${t.guide.rooftopPhotos[index]} — ${language === "fr" ? "agrandir la photo" : language === "pt" ? "ampliar foto" : language === "en" ? "enlarge photo" : language === "es" ? "ampliar foto" : "foto vergroten"}`}>
                        <img src={`/apartamento/${photo}`} alt="" loading="lazy" />
                        <span>{t.guide.rooftopPhotos[index]}</span>
                      </button>
                    </figure>)}
                  </div>}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {selectedRooftopPhoto !== null && <dialog ref={photoDialogRef} className="rooftop-lightbox" aria-label={t.guide.rooftopPhotos[selectedRooftopPhoto]} onClose={() => setSelectedRooftopPhoto(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelectedRooftopPhoto(null); }}>
        <button type="button" className="rooftop-lightbox-close" aria-label={t.guide.closePhoto} onClick={() => setSelectedRooftopPhoto(null)} autoFocus><X aria-hidden="true" /></button>
        <figure>
          <img src={`/apartamento/${selectedRooftopPhoto === 0 ? "cobertura-pista.jpg" : "cobertura-vista.jpg"}`} alt={t.guide.rooftopPhotos[selectedRooftopPhoto]} />
          <figcaption>{t.guide.rooftopPhotos[selectedRooftopPhoto]}</figcaption>
        </figure>
      </dialog>}

      <PropertyShowcase language={language} />

      <section className="city-section" id="mapa">
        <div className="city-inner">
          <SectionHeading eyebrow={t.cityEyebrow} title={t.cityTitle} intro={t.cityIntro} />
          <div className="map-shell">
            <iframe title={language === "fr" ? "Carte des lieux à découvrir près de la Torre Evidence" : language === "nl" ? "Kaart met bezienswaardigheden bij Torre Evidence" : language === "en" ? "Map of places near Torre Evidence" : language === "es" ? "Mapa de lugares cerca de Torre Evidence" : "Mapa de pontos de interesse próximos à Torre Evidence"} src="https://www.google.com/maps/d/u/0/embed?mid=1ZvQHCJBfEfJSD6iFA0f8zVFVM5aZ5_k&ehbc=2E312F" loading="lazy" />
            <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=Av.+Alcindo+Cacela,+2304,+Belém,+PA" target="_blank" rel="noreferrer"><MapPinned /> {t.openMap}<ArrowUpRight /></a>
          </div>
          <div className="places-grid">
            {t.places.map(([name, description], index) => (
              <a key={name} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeQueries[index])}`} target="_blank" rel="noreferrer">
                <span>0{index + 1}</span><div><strong>{name}</strong><p>{description}</p></div><ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
      </section>

      <EventsSection language={language} />

      <section className="content-section survey-section" id="avaliacao">
        <SectionHeading eyebrow={t.surveyEyebrow} title={t.surveyTitle} intro={t.surveyIntro} />
        <form className="survey-form" onSubmit={submitFeedback}>
          <div className="choice-row">
            <fieldset>
              <legend>{t.enjoyed} *</legend>
              <label><input type="radio" name="enjoyedStay" value="yes" /><span>{t.yes}</span></label>
              <label><input type="radio" name="enjoyedStay" value="no" /><span>{t.no}</span></label>
            </fieldset>
            <fieldset>
              <legend>{t.recommend} *</legend>
              <label><input type="radio" name="wouldRecommend" value="yes" /><span>{t.yes}</span></label>
              <label><input type="radio" name="wouldRecommend" value="no" /><span>{t.no}</span></label>
            </fieldset>
          </div>
          <label className="field-label">{t.booking} *
            <NativeSelect name="bookingChannel" defaultValue="" className="field-control" required>
              <NativeSelectOption value="" disabled>{t.choose}</NativeSelectOption>
              {t.channels.map((channel) => <NativeSelectOption key={channel} value={channel}>{channel}</NativeSelectOption>)}
            </NativeSelect>
          </label>
          <div className="field-grid">
            <label className="field-label">{t.highlight}<Textarea name="highlight" rows={4} maxLength={800} /></label>
            <label className="field-label">{t.improvement}<Textarea name="improvement" rows={4} maxLength={800} /></label>
          </div>
          <label className="field-label">{t.name} *<Input name="guestName" maxLength={120} required /></label>
          <label className="field-label">{t.message}<Textarea name="finalMessage" rows={4} maxLength={1200} /></label>
          <div className="submit-row">
            <p><ShieldCheck /> {t.privacy}</p>
            <Button type="submit" disabled={submitting || submitted} size="lg" className="submit-button">
              {submitted ? <><Check /> {t.success}</> : submitting ? t.submitting : <><Send /> {t.submit}</>}
            </Button>
          </div>
        </form>
      </section>

      <footer>
        <div className="brand footer-brand"><img className="brand-logo" src="/te904-logo.jpeg" alt="Símbolo TE 904 da Torre Evidence" /><span><strong>{t.footer}</strong><small>Belém · Pará</small></span></div>
        <div className="footer-links">
          <a href="https://api.whatsapp.com/send?phone=5591988241288"><MessageCircle /> {t.host}</a>
          <a className="developer-credit" href="https://leitaolabs.com.br" target="_blank" rel="noreferrer">
            <img src="/leitao-labs-logo.jpeg" alt="Leitão Labs" />
            <span>{language === "fr" ? "Développé par" : language === "nl" ? "Ontwikkeld door" : language === "en" ? "Developed by" : language === "es" ? "Desarrollado por" : "Desenvolvido pela"} <strong>Leitão Labs</strong></span>
          </a>
        </div>
      </footer>

      <nav className="mobile-nav" aria-label={language === "fr" ? "Navigation mobile" : language === "nl" ? "Mobiele navigatie" : language === "en" ? "Mobile navigation" : language === "es" ? "Navegación móvil" : "Navegação móvel"}>
        {mobileNavItems.map(({ icon: Icon, index }) => <a href={`#${sectionIds[index]}`} key={sectionIds[index]}><Icon /><span>{t.nav[index]}</span></a>)}
      </nav>
    </main>
  );
}
