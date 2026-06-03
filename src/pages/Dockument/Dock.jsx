import React, { useState } from "react";
import styles from "./Dock.module.css";

const dictionary = {
  de: {
    title: "Projektdokumentation",
    subtitle: "ABM4Energy Transition",
    back: "Zurück zur Übersicht",
    sections: [
      {
        id: "intro",
        title: "1. Einleitung",
        shortDesc: "Zusammenfassung des Studienprojekts.",
        fullDesc:
          "Im Studienprojekt „ABM4Energy Transition - Social Network“ wird ein Prototyp entwickelt, mit dem sich Datensätze in soziale Netzwerkstrukturen überführen, analysieren und interaktiv visualisieren lassen. Ziel ist es, Beziehungen zwischen Akteuren der Energiewende sichtbar zu machen und komplexe Zusammenhänge in Form eines Graphen verständlich darzustellen.",
        icon: "🌍",
      },
      {
        id: "motivation",
        title: "2. Motivation",
        shortDesc: "Warum dieses Projekt wichtig ist.",
        fullDesc:
          "Die Energiewende ist ein komplexes Themenfeld, in dem Akteure (Politik, Unternehmen, Forschung, Bürger) miteinander in Beziehung stehen. Diese Wechselwirkungen sind oft schwer zu erkennen. Netzwerkanalysen eignen sich hierbei, um Beziehungen, Einflüsse und Dynamiken sichtbar zu machen.",
        icon: "💡",
      },
      {
        id: "goals",
        title: "3. Zielsetzung",
        shortDesc: "Was wir konkret erreichen wollen.",
        fullDesc:
          "Der entwickelte Prototyp soll Daten einlesen und in eine Netzwerkstruktur (Knoten und Kanten) transformieren. Das System stellt diese Struktur über ein Backend bereit und visualisiert sie in einem Frontend interaktiv (z. B. Auswahl von Elementen, Anzeige von Beziehungsinformationen).",
        icon: "🎯",
      },
      {
        id: "research",
        title: "4. Forschungsfragen",
        shortDesc: "Die zentralen Fragen unseres Projekts.",
        fullDesc:
          "F1: Wie können Daten zur Energiewende als Netzwerk dargestellt werden?\nF2: Welche technische Struktur eignet sich für automatisierte Verarbeitung und Bereitstellung?\nF3: Welche Form der interaktiven Visualisierung hilft Nutzern am besten, Netzwerke zu erkunden?",
        icon: "🔍",
      },
      {
        id: "packages",
        title: "5. Arbeitspakete (AP)",
        shortDesc: "Wie wir unsere Arbeit strukturiert haben.",
        fullDesc:
          "AP1: Projektmanagement (Organisation, Planung, Berichte).\nAP2: Datenbasis und Netzwerkmodellierung (Quellen, Strukturierung).\nAP3: Backend und Datenverarbeitung (Architektur, Graphgenerierung, API).\nAP4: Frontend und Interaktion (UI, Visualisierung, API-Anbindung).\nAP5: Integration, Test und Optimierung (Zusammenführung des Gesamtsystems).",
        icon: "⚙️",
      },
      {
        id: "team",
        title: "6. Projektteam",
        shortDesc: "Wer an diesem Projekt arbeitet.",
        fullDesc:
          "Das Projektteam besteht aus fünf Mitgliedern: Jakob Kammerer (Projektleitung), Rauan Dauletbek (Technische Leitung Backend), Innokentii Mikhalevskii (Backend & Integration), Uliana Kozlytska (Leitung UI/UX & Visualisierung) und Yauheniya Litvintsava (Leitung Frontend-Konzeption & Testing). Betreut wird das Projekt von Georg Weinberger.",
        icon: "👥",
      },
    ],
  },
  ru: {
    title: "Документация проекта",
    subtitle: "ABM4Energy Transition",
    back: "Назад к списку",
    sections: [
      {
        id: "intro",
        title: "1. Введение",
        shortDesc: "Краткий обзор учебного проекта.",
        fullDesc:
          "В рамках проекта разрабатывается прототип, с помощью которого наборы данных преобразуются в структуры социальных сетей, анализируются и интерактивно визуализируются. Цель — сделать отношения между участниками энергетического перехода видимыми в виде понятного графа.",
        icon: "🌍",
      },
      {
        id: "motivation",
        title: "2. Мотивация",
        shortDesc: "Почему этот проект важен.",
        fullDesc:
          "Энергетический переход — это сложная сфера со множеством участников (политика, бизнес, наука, граждане). Их взаимодействия часто скрыты. Сетевой анализ отлично подходит для того, чтобы сделать эти связи и динамику наглядными.",
        icon: "💡",
      },
      {
        id: "goals",
        title: "3. Цели",
        shortDesc: "Чего мы хотим достичь.",
        fullDesc:
          "Прототип должен считывать данные и трансформировать их в сетевую структуру (узлы и связи). Бэкенд предоставляет эти данные, а фронтенд обеспечивает их интерактивную визуализацию (выбор элементов, просмотр связей).",
        icon: "🎯",
      },
      {
        id: "research",
        title: "4. Исследовательские вопросы",
        shortDesc: "Главные вопросы нашего проекта.",
        fullDesc:
          "В1: Как подготовить данные для отображения в виде сети?\nВ2: Какая техническая структура лучше всего подходит для автоматизации?\nВ3: Какой формат визуализации поможет пользователям лучше всего исследовать связи?",
        icon: "🔍",
      },
      {
        id: "packages",
        title: "5. Рабочие пакеты (AP)",
        shortDesc: "Как структурирована наша работа.",
        fullDesc:
          "AP1: Менеджмент (планирование, отчеты).\nAP2: Данные и моделирование (источники, структура).\nAP3: Бэкенд (архитектура, генерация графов, API).\nAP4: Фронтенд (UI, визуализация).\nAP5: Интеграция и тестирование (сборка системы).",
        icon: "⚙️",
      },
      {
        id: "team",
        title: "6. Команда проекта",
        shortDesc: "Кто работает над проектом.",
        fullDesc:
          "Команда из 5 человек: Якоб Каммерер (руководитель), Рауан Даулетбек (техлид бэкенда), Иннокентий Михалевский (бэкенд и интеграция), Ульяна Козлицкая (UI/UX и визуализация), Евгения Литвинцева (фронтенд и тестирование). Руководитель: Георг Вайнбергер.",
        icon: "👥",
      },
    ],
  },
  en: {
    title: "Project Documentation",
    subtitle: "ABM4Energy Transition",
    back: "Back to overview",
    sections: [
      {
        id: "intro",
        title: "1. Introduction",
        shortDesc: "Summary of the study project.",
        fullDesc:
          "We are developing a prototype to convert datasets into social network structures, analyze them, and visualize them interactively. The goal is to make the relationships between energy transition actors visible as an understandable graph.",
        icon: "🌍",
      },
      {
        id: "motivation",
        title: "2. Motivation",
        shortDesc: "Why this project is important.",
        fullDesc:
          "The energy transition involves many actors (politics, companies, research, citizens) whose interactions are often hard to see. Network analysis is ideal for making these relationships, influences, and dynamics visible.",
        icon: "💡",
      },
      {
        id: "goals",
        title: "3. Objectives",
        shortDesc: "What we aim to achieve.",
        fullDesc:
          "The prototype must read data and transform it into a network structure (nodes and edges). The backend provides this structure, and the frontend allows interactive exploration (selecting elements, viewing relationships).",
        icon: "🎯",
      },
      {
        id: "research",
        title: "4. Research Questions",
        shortDesc: "Core questions of our project.",
        fullDesc:
          "Q1: How can energy transition data be modeled as a network?\nQ2: What technical structure is best for automated processing?\nQ3: Which interactive visualization format is best for exploring these networks?",
        icon: "🔍",
      },
      {
        id: "packages",
        title: "5. Work Packages (AP)",
        shortDesc: "How our work is structured.",
        fullDesc:
          "AP1: Project Management (planning, reports).\nAP2: Data & Modeling (sources, structure).\nAP3: Backend (architecture, graph generation, API).\nAP4: Frontend (UI, visualization).\nAP5: Integration & Testing (system assembly).",
        icon: "⚙️",
      },
      {
        id: "team",
        title: "6. Project Team",
        shortDesc: "Who is working on this.",
        fullDesc:
          "Team of 5: Jakob Kammerer (Project Lead), Rauan Dauletbek (Backend Lead), Innokentii Mikhalevskii (Backend & Integration), Uliana Kozlytska (UI/UX & Visualization), Yauheniya Litvintsava (Frontend & Testing). Supervisor: Georg Weinberger.",
        icon: "👥",
      },
    ],
  },
};

export default function Dock() {
  const [lang, setLang] = useState("de");

  // ИЗМЕНЕНИЕ 1: Теперь мы храним не объект, а только его ID
  const [activeSectionId, setActiveSectionId] = useState(null);

  const t = dictionary[lang];

  // ИЗМЕНЕНИЕ 2: Динамически находим нужную секцию на выбранном языке
  const activeSection = activeSectionId
    ? t.sections.find((section) => section.id === activeSectionId)
    : null;

  return (
    <div className={styles["app-container"]}>
      <header className={styles["app-header"]}>
        <div className={styles["header-content"]}>
          <div className={styles["lang-switcher"]}>
            {/* ИЗМЕНЕНИЕ 3: При клике на язык меняется только язык */}
            <button
              className={lang === "de" ? styles.active : ""}
              onClick={() => setLang("de")}
            >
              DE
            </button>
            <button
              className={lang === "ru" ? styles.active : ""}
              onClick={() => setLang("ru")}
            >
              RU
            </button>
            <button
              className={lang === "en" ? styles.active : ""}
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className={styles["app-main"]}>
        {!activeSectionId ? (
          <div className={styles["list-view"]}>
            <div className={styles["hero-section"]}>
              <h1 className={styles["main-title"]}>{t.title}</h1>
              <p className={styles["main-subtitle"]}>{t.subtitle}</p>
            </div>

            <div className={styles["cards-container"]}>
              {t.sections.map((section) => (
                <div
                  key={section.id}
                  className={styles.card}
                  // ИЗМЕНЕНИЕ 4: Сохраняем только ID при клике
                  onClick={() => setActiveSectionId(section.id)}
                >
                  {/* ЭФФЕКТ НЕУЛОВИМЫХ МОЛНИЙ В СТИЛЕ TG PREMIUM */}
                  <div className={styles["lightning-wrapper"]}>
                    <svg className={styles["lightning-svg"]} viewBox="0 0 200 200" preserveAspectRatio="none">
                      {/* Основная изящная молния */}
                      <path 
                        d="M 160,0 L 120,65 L 145,60 L 90,130 L 115,125 L 60,200" 
                        className={styles["lightning-path"]}
                      />
                      {/* Дополнительное тонкое ответвление для объема */}
                      <path 
                        d="M 135,40 L 110,80 L 125,75 L 95,120" 
                        className={styles["lightning-path"]}
                      />
                    </svg>
                    {/* Мягкий бегущий блик, создающий перелив */}
                    <div className={styles["lightning-shimmer"]}></div>
                  </div>

                  <div className={styles["card-icon"]}>{section.icon}</div>
                  <div className={styles["card-content"]}>
                    <h2>{section.title}</h2>
                    <p>{section.shortDesc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={styles["detail-view"]}>
            <button
              className={styles["back-button"]}
              // ИЗМЕНЕНИЕ 5: Сбрасываем ID при нажатии "Назад"
              onClick={() => setActiveSectionId(null)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              {t.back}
            </button>

            <div className={styles["detail-card"]}>
              {/* Показываем данные найденной секции */}
              <div className={styles["detail-icon"]}>{activeSection.icon}</div>
              <h2 className={styles["detail-title"]}>{activeSection.title}</h2>
              <div className={styles["detail-divider"]}></div>
              <div className={styles["detail-text"]}>
                {activeSection.fullDesc.split("\n").map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
