let player = {
  name: "Rookie",
  day: 1,
  money: 500,
  health: 100,
  wanted: 0,
  rep: 0,
  car: "Old Sedan",
  carLevel: 1,
  jailDays: 0
};

const missions = [
  {
    title: "Package Run",
    text: "A guy at the gas station offers you $800 to drive a package across town. He won't say what's inside.",
    choices: [
      {
        text: "Take the job",
        action: () => {
          let risk = 35 - player.carLevel * 5;
          if (roll(risk)) {
            player.wanted += 2;
            player.money += 800;
            player.rep += 5;
            log("You delivered the package and made $800, but cops noticed your car.", "bad");
          } else {
            player.money += 800;
            player.rep += 3;
            log("You delivered the package clean and made $800.", "good");
          }
        }
      },
      {
        text: "Ask questions",
        action: () => {
          player.rep -= 1;
          log("He got annoyed and left. No money made.", "bad");
        }
      },
      {
        text: "Refuse",
        action: () => {
          player.rep += 1;
          log("You walked away from trouble.", "good");
        }
      }
    ]
  },
  {
    title: "Back Road Race",
    text: "Some locals are racing on a back road. Entry fee is $250. Winner gets $1,500.",
    choices: [
      {
        text: "Enter race",
        action: () => {
          if (player.money < 250) {
            log("You don't have $250 to enter.", "bad");
            return;
          }

          player.money -= 250;

          let winChance = 35 + player.carLevel * 12;

          if (roll(winChance)) {
            player.money += 1500;
            player.rep += 7;
            log("You won the race and made $1,500.", "good");
          } else {
            player.health -= 10;
            player.wanted += 1;
            log("You lost the race and barely avoided wrecking.", "bad");
          }
        }
      },
      {
        text: "Watch only",
        action: () => {
          player.rep += 1;
          log("You watched the race and met some locals.", "good");
        }
      }
    ]
  },
  {
    title: "Detective Tip",
    text: "A detective offers you $600 for information about a local crew.",
    choices: [
      {
        text: "Give the info",
        action: () => {
          player.money += 600;
          player.wanted = Math.max(0, player.wanted - 1);
          player.rep -= 5;
          log("You gave information to the detective. You made $600 but lost street reputation.", "bad");
        }
      },
      {
        text: "Stay loyal",
        action: () => {
          player.rep += 6;
          player.wanted += 1;
          log("You stayed loyal. Your reputation went up, but cops are watching you.", "good");
        }
      }
    ]
  },
  {
    title: "Store Robbery Offer",
    text: "Someone wants you to help rob a small store after closing.",
    choices: [
      {
        text: "Help rob it",
        action: () => {
          let caughtChance = 55 - player.rep / 2;

          if (roll(caughtChance)) {
            player.wanted += 5;
            player.jailDays = 3;
            player.money -= 300;
            log("The robbery went bad. You got arrested and fined $300.", "bad");
          } else {
            player.money += 2500;
            player.rep += 12;
            player.wanted += 3;
            log("The robbery worked. You made $2,500, but your wanted level rose.", "bad");
          }
        }
      },
      {
        text: "Walk away",
        action: () => {
          player.rep -= 1;
          log("You walked away. Smart move, but the crew thinks you're soft.", "good");
        }
      }
    ]
  },
  {
    title: "Missing Person Case",
    text: "A woman asks you to help find her missing brother. She can only pay $400.",
    choices: [
      {
        text: "Help her",
        action: () => {
          player.money += 400;
          player.rep += 4;
          player.wanted = Math.max(0, player.wanted - 1);
          log("You helped solve the case and made $400. People respect you more.", "good");
        }
      },
      {
        text: "Ignore it",
        action: () => {
          player.rep -= 2;
          log("You ignored the case. Nothing changed except your conscience.", "bad");
        }
      }
    ]
  }
];

function $(id) {
  return document.getElementById(id);
}

function roll(chance) {
  return Math.random() * 100 < chance;
}

function money(n) {
  return Math.floor(n).toLocaleString();
}

function update() {
  player.health = Math.max(0, Math.min(100, player.health));
  player.wanted = Math.max(0, player.wanted);
  player.money = Math.floor(player.money);

  $("playerName").innerText = player.name;
  $("day").innerText = player.day;
  $("money").innerText = money(player.money);
  $("health").innerText = player.health;
  $("wanted").innerText = player.wanted;
  $("rep").innerText = player.rep;
  $("car").innerText = player.car;

  if (player.jailDays > 0) {
    $("status").innerText = `Jail (${player.jailDays} days)`;
  } else if (player.wanted >= 8) {
    $("status").innerText = "Wanted";
  } else {
    $("status").innerText = "Free";
  }

  if (player.health <= 0) {
    log("You died from your injuries. Refresh to restart.", "bad");
    disableButtons();
  }
}

function log(text, type = "") {
  const div = document.createElement("div");
  div.className = `log-item ${type}`;
  div.innerText = `Day ${player.day}: ${text}`;
  $("log").prepend(div);
}

function disableButtons() {
  document.querySelectorAll("button").forEach(btn => {
    btn.disabled = true;
  });
}

function nextDay() {
  player.day++;

  if (player.jailDays > 0) {
    player.jailDays--;
    player.health -= 3;
    log("You spent the day in jail.", "bad");

    if (player.jailDays === 0) {
      player.wanted = Math.max(0, player.wanted - 5);
      log("You were released from jail.", "good");
    }

    update();
    return;
  }

  if (player.wanted > 0) {
    if (roll(player.wanted * 8)) {
      player.jailDays = 2 + Math.floor(player.wanted / 3);
      player.money -= 250;
      log("Police caught up with you. You got locked up.", "bad");
    } else {
      player.wanted = Math.max(0, player.wanted - 1);
      log("You kept moving and avoided police for another day.", "good");
    }
  } else {
    log("A quiet day passed.", "good");
  }

  if (player.money < 0) {
    player.health -= 5;
    log("Being broke is wearing you down.", "bad");
  }

  update();
}

function workJob() {
  if (player.jailDays > 0) {
    log("You can't work while in jail.", "bad");
    return;
  }

  const pay = 120 + player.rep * 3;
  player.money += pay;
  player.health -= 2;

  log(`You worked a legal job and made $${money(pay)}.`, "good");
  update();
}

function doMission() {
  if (player.jailDays > 0) {
    log("You can't take missions while in jail.", "bad");
    return;
  }

  const mission = missions[Math.floor(Math.random() * missions.length)];
  const box = $("missionBox");

  box.innerHTML = `
    <h3>${mission.title}</h3>
    <p>${mission.text}</p>
    <div class="mission-actions"></div>
  `;

  const actions = box.querySelector(".mission-actions");

  mission.choices.forEach(choice => {
    const btn = document.createElement("button");
    btn.innerText = choice.text;
    btn.onclick = () => {
      choice.action();
      box.innerHTML = "Mission complete. Find another mission when you're ready.";
      update();
    };
    actions.appendChild(btn);
  });
}

function layLow() {
  if (player.jailDays > 0) {
    log("You're already laying low in jail.", "bad");
    return;
  }

  player.wanted = Math.max(0, player.wanted - 3);
  player.money -= 100;
  player.health += 5;

  log("You laid low for the day. Wanted level dropped, but it cost $100.", "good");
  update();
}

function buyCar() {
  if (player.money < 2500) {
    log("You need $2,500 to buy a better car.", "bad");
    return;
  }

  if (player.carLevel >= 4) {
    log("You already have one of the best cars in town.", "good");
    return;
  }

  player.money -= 2500;
  player.carLevel++;

  if (player.carLevel === 2) player.car = "Street Mustang";
  if (player.carLevel === 3) player.car = "Built Camaro";
  if (player.carLevel === 4) player.car = "Hellcat";

  player.rep += 5;

  log(`You bought a ${player.car}.`, "good");
  update();
}

function heal() {
  if (player.money < 300) {
    log("You need $300 for the doctor.", "bad");
    return;
  }

  player.money -= 300;
  player.health += 35;

  log("You visited the doctor and recovered health.", "good");
  update();
}

update();
log("You arrived in town with $500 and an old sedan.", "good");