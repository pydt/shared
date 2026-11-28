import { Component, EventEmitter, Input, OnDestroy, Output, ViewChild, ChangeDetectionStrategy } from "@angular/core";
import { TooltipDirective } from "ngx-bootstrap/tooltip";
import { SteamProfileMap } from "../profile-cache.service";
import { CivDef, CivGame, Game, GamePlayer, SteamProfile } from "../_gen/swagger/api";

@Component({
  selector: "pydt-player-avatar",
  templateUrl: "./player-avatar.component.html",
  styleUrls: ["./player-avatar.component.css"],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TooltipDirective],
})
export class PlayerAvatarComponent implements OnDestroy {
  @Input() game: Game;
  @Input() index: number;
  @Input() players: GamePlayer[] = [];
  @Input() gamePlayerProfiles: SteamProfileMap;
  @Input() civDefs: CivDef[] = [];
  @Input() civGame: CivGame;
  @Input() size: "BIG" | "SMALL" = "SMALL";
  @Input() thumbnailOnly = false;
  @Input() thumbnailOnlyDragMode = false;
  // eslint-disable-next-line @angular-eslint/no-output-native
  @Output() click = new EventEmitter<GamePlayer>();
  @ViewChild("tooltip") tooltip: TooltipDirective;
  isMouseOver = false;

  get hasClickListener() {
    return !!this.click.observers.length;
  }

  get player() {
    return this.players[this.index];
  }

  get civDef() {
    return this.civDefs[this.index];
  }

  get civilizationDef() {
    if (!this.civGame?.separateLeaderCiv || !this.player?.civilization) {
      return undefined;
    }

    return this.civGame.civilizations?.find(civ => civ.civKey === this.player.civilization);
  }

  get civBadgeSrc() {
    return this.isMouseOver && this.civilizationDef
      ? `https://www.playyourdamnturn.com/img/civs/${this.civilizationDef.imageFileName}`
      : null;
  }

  get civBadgeSize() {
    return this.size === "BIG" ? "24px" : "14px";
  }

  get tooltipHtml() {
    if (this.player) {
      const profile = this.gamePlayerProfiles[this.player.steamId];
      let playerName = "AI";

      if (profile && !this.player.hasSurrendered) {
        playerName = profile.personaname;
      }

      let civDesc = "Unknown Civ";

      if (this.civDef) {
        civDesc = this.civDef.fullDisplayName;
      }

      if (this.civilizationDef) {
        civDesc += ` - ${this.civilizationDef.civDisplayName}`;
      }

      let result = `${playerName} /<br />${civDesc}`;

      if (!this.player.hasSurrendered) {
        if (profile) {
          if (profile.timezone) {
            result += `<br />${profile.timezone}`;
          }

          if (profile.comments) {
            result += `<br />${profile.comments}`;
          }
        }

        if (this.player.substitutionRequested) {
          result += `<br />SUBSTITUTION REQUESTED`;
        }
      }

      return result;
    }
    if (this.isEmptyHumanSlot) {
      return "Empty Human Slot";
    }

    return "AI";
  }

  get avatarSize() {
    return this.size === "BIG" ? "64px" : "32px";
  }

  get vacationTop() {
    return this.size === "BIG" ? "22px" : "5px";
  }

  get thumbnailMarginBottom() {
    return this.size === "BIG" ? null : "0px";
  }

  get isHuman() {
    return this.player && this.player.steamId && !this.player.hasSurrendered;
  }

  get isEmptyHumanSlot() {
    return !this.player && this.game && !this.game.inProgress && this.index < this.game.humans;
  }

  get imgSrc() {
    if (this.isMouseOver) {
      const image = this.civDef ? this.civDef.imageFileName : "RANDOM_RANDOM.png";

      return `https://www.playyourdamnturn.com/img/civs/${image}`;
    }

    if (this.player?.isDead) {
      return "https://www.playyourdamnturn.com/img/skull-and-crossbones.svg";
    }

    if (this.isHuman) {
      return (this.gamePlayerProfiles[this.player.steamId] || ({} as SteamProfile)).avatarmedium;
    }

    if (this.isEmptyHumanSlot) {
      return "https://www.playyourdamnturn.com/img/emptyslot.svg";
    }

    return "https://www.playyourdamnturn.com/img/robot.png";
  }

  playerIsOnVacation(player: GamePlayer) {
    const profile = this.gamePlayerProfiles[player.steamId];

    return this.isHuman && profile ? !!profile.vacationMode : false;
  }

  iconMouseOver() {
    this.isMouseOver = true;
  }

  iconMouseOut() {
    this.isMouseOver = false;
  }

  ngOnDestroy() {
    this.tooltip.hide();
  }
}
