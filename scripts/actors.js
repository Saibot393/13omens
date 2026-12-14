const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
import {o13SheetMixin} from "./components/sheet.js";

import { o13pcActorMixin, pcDataModel } from "./actors/pc.js";
import { o13storyActorMixin, storyDataModel } from "./actors/story.js";
import { o13npcActorMixin, npcDataModel } from "./actors/npc.js";

import {o13tokenCreator} from "./dialogues/tokenCreator.js";

export const actorDMs = {story : storyDataModel, pc : pcDataModel, npc : npcDataModel}

export class o13Actor extends Actor {
	static _disPatchInfo = {
		typePatches : {
			pc : o13pcActorMixin(o13Actor),
			story : o13storyActorMixin(o13Actor),
			npc : o13npcActorMixin(o13Actor)
		}
	}
		
	async createEmbeddedDocuments(embeddedName, data = [], operation = {}) {
		const localData = foundry.utils.deepClone(data);
		
		try {
			if (embeddedName == "Item") {
				const types = [...new Set(localData.map(entry => entry.type))];
				for (const type of types) {
					const typeItems = this.items.filter(item => item.type == type);
					let sortValue = Math.max(...typeItems.map(item => item.sort));
					if (!isNaN(sortValue) && sortValue > -Infinity) {
						for (const entry of localData) {
							if (entry.type == type) {
								sortValue = sortValue + 100000;
								entry.sort = sortValue;
							}
						}
					}
				}
			}
		} catch (error) {
			console.error(`Error during 13 Omens pre item sort:`, error);
		}
		
		await super.createEmbeddedDocuments(embeddedName, localData, operation);
	}
	
	async _onUpdate(changed, options, userId) {
		await super._onUpdate(changed, options, userId);
		
		if (game.user.id == userId) {
			if (changed.img) {
				if (this.autoTokenCreator) {
					this.openTokenCreator()
				}
			}
		}
	}
	
	refresh() {
		this.prepareData();
		this.render();
	}
	
	async openTokenCreator() {
		if (o13tokenCreator.usercanUse(true)) {
			const tokenPath = await new o13tokenCreator(this.img, {tokenName : this.name}).wait(true);
			
			if (tokenPath) {
				this.update({
					prototypeToken: {
						texture : {
							src : tokenPath
						}
					}
				});
			}
		}
	}
	
	prepareDerivedData() {
        super.prepareDerivedData();
		
		const currentAEOverrides = foundry.utils.deepClone(this.overrides ?? {});
		
		if (!this._lastAEOverrides) {
			this._lastAEOverrides = {};
		}
		
		const adddiff = foundry.utils.diffObject(this._lastAEOverrides, currentAEOverrides);
		const remdiff = foundry.utils.diffObject(currentAEOverrides, this._lastAEOverrides);

		this._lastAEOverrides = currentAEOverrides;
		
		if (!foundry.utils.isEmpty(adddiff) || !foundry.utils.isEmpty(remdiff)) {
			this._onAEOverrideChange(adddiff, remdiff);
		}
	}
	
	_onAEOverrideChange(adddiff, remdiff) {

	}
	
	get isPC() {
		return this.type == "pc";
	}
	
	get isStory() {
		return this.type == "story";
	}
	
	get isNPC() {
		return this.type == "npc";
	}
	
	get isHostView() {
		return game.user.isGM;
	}
	
	get isPlayerView() {
		return !game.user.isGM;
	}

	get primeActiveOwner() {
		const owners = Array.from(game.users).filter(user => this.testUserPermission(user, 3)).filter(user => user.active);

		const characterOwner = owners.find(user => user.character == this);
		if (characterOwner?.active) return characterOwner;

		const playerOwner = owners.find(owner => !owner.isGM);
		if (playerOwner) return playerOwner;

		return owners[0];
	}

	get primePlayer() {
		const owners = Array.from(game.users).filter(user => this.testUserPermission(user, 3)).filter(user => !user.isGM);

		const characterOwner = owners.find(user => user.character == this);
		if (characterOwner?.active) return characterOwner;

		return owners[0];
	}
  
	get inventory() {
		return [...this.items].filter(item => item.type == "gear");
	}
	
	get autoTokenCreator() {
		return game.settings.get("13omens", "autoTokenCreator");
	}
	
	get tokenCreatorButton() {
		return game.settings.get("13omens", "tokenCreatorButton") && this.isOwner;
	}
	
	get defaultPortrait() {
		return "icons/svg/mystery-man.svg";
	}
	
	get hasDefaultPortrait() {
		return this.img == this.defaultPortrait;
	}
}

export class o13ActorSheet extends o13SheetMixin(HandlebarsApplicationMixin(ActorSheetV2)) {
	static DEFAULT_OPTIONS = {
		classes: ["13omens", "actor-sheet"],
		position: {
			width: 600,
			height: 800
		},
		actions: {
		}
	};

	_prepareSubmitData(event, form, formData, updateData) {
		if (this.actor?.isStory && formData?.object) {
			for (const i of [0,1,2,3]) {
				if (!formData.object.hasOwnProperty(`system.acts.${i}.omenDiceThreshold`)) {
					formData.object[`system.acts.${i}.omenDiceThreshold`] = this.actor?.system.acts?.[i]?.omenDiceThreshold || CONFIG["13OMENS"].DEFAULTACTOMENDCIETHRESHOLD[i];
				}
			}
		}

		return super._prepareSubmitData(event, form, formData, updateData);
	}
	
	async viewStory(event, target) {
		this.actor.storyActor?.sheet.render(true);
	}
	
	async rollAspect(event, target) {
		if (this.actor.type == "pc") {
			const aspectName = target.getAttribute("aspect-name");
			if (aspectName) {
				this.actor.rollAspect(aspectName, {}, event.shiftKey);
			}
		}
	}
	
	async openArchetype(event, target) {
		if (this.actor.type == "story") {
			const archetypeID = target.getAttribute("archetype-id");
			
			const archetype = this.actor.items.get(archetypeID);
			
			if (archetype && archetype.type == "archetype") {
				archetype.sheet.render(true);
			}
		}
	}
	
	async deleteArchetype(event, target) {
		if (this.actor.type == "story") {
			const archetypeID = target.getAttribute("archetype-id");
			this.actor.deleteArchetype(archetypeID);
		}
	}
	
	async openPC(event, target) {
		if (this.actor.type == "story") {
			const pcID = target.getAttribute("pc-id");
			
			const pc = this.actor.pcActors.find(actor => actor.id == pcID);
			
			if (pc && pc.type == "pc") {
				pc.sheet.render(true);
			}
		}
	}

	async resetorePCPerScenePerks(event, target) {
		if (this.actor.type == "story") {
			const pcID = target.getAttribute("pc-id");

			const pc = this.actor.pcActors.find(actor => actor.id == pcID);

			if (pc && pc.type == "pc") {
				pc.resetorePerScenePerks();
			}
		}
	}
	
	async removePC(event, target) {
		if (this.actor.type == "story") {
			const pcID = target.getAttribute("pc-id");
			return this.actor.removePC(pcID);
		}
	}
	
	async removePerk(event, target) {
		if (this.actor.type == "pc") {
			const perkID = target.getAttribute("perk-id");
			
			return this.actor.removePerk(perkID);
		}
	}
	
	async restoreUse(event, target) {
		if (this.actor.type == "pc") {
			const perkID = target.getAttribute("perk-id");
			
			return this.actor.restorePerkUse(perkID);
		}
	}
	
	async openPerk(event, target) {
		if (this.actor.type == "pc") {
			const perkid = target.getAttribute("perk-id");
			
			const perk = this.actor.items.get(perkid);
			
			if (perk?.isPerk) {
				perk.sheet.render(true);
			}
		}
	}
	
	async removeGear(event, target) {
		if (this.actor.isInventoryActor) {
			const gearID = target.getAttribute("gear-id");
			
			return this.actor.removeGear(gearID);
		}
	}
	
	async openGear(event, target) {
		if (this.actor.isInventoryActor) {
			const gearid = target.getAttribute("gear-id");
			
			const gear = this.actor.items.get(gearid);
			
			if (gear?.isGear) {
				gear.sheet.render(true);
			}
		}
	}
	
	async breakGear(event, target) {
		if (this.actor.isInventoryActor) {
			const gearid = target.getAttribute("gear-id");
			
			const gear = this.actor.items.get(gearid);
			
			if (gear?.isGear) {
				gear.breakGear();
			}
		}
	}
	
	async repairGear(event, target) {
		if (this.actor.isInventoryActor) {
			const gearid = target.getAttribute("gear-id");
			
			const gear = this.actor.items.get(gearid);
			
			if (gear?.isGear) {
				gear.repairGear();
			}
		}
	}
	
	async toggleSelectGear(event, target) {
		if (this.actor.type == "pc") {
			const gearid = target.getAttribute("gear-id");
			
			this.actor.toggleSelectGear(gearid);
		}
	}
	
	async takeWound(event, target) {
		if (this.actor.type == "pc") {
			this.actor.takeWound({face : 6, cheatDeath : false})
		}
	}
	
	async cheatDeath(event, target) {
		if (this.actor.type == "pc") {
			this.actor.takeWound({face : 6, cheatDeath : true})
		}
	}
	
	async advanceAct(event, target) {
		if (this.actor.type == "story") {
			this.actor.advanceAct(null, event.shiftKey);
		}
	}
	
	async resettoPrologue(event, target) {
		if (this.actor.type == "story") {
			this.actor.resettoPrologue(event.shiftKey);
		}
	}
	
	async usePerk(event, target) {
		if (this.actor.type == "pc") {
			const perkID = target.getAttribute("perk-id");
			
			
			this.actor.usePerk(perkID);
		}
	}
	
	async posttoChat(event, target) {
		if (this.actor.isInventoryActor) {
			const perkID = target.getAttribute("perk-id");
			const gearID = target.getAttribute("gear-id");

			if (perkID) {
				this.actor.perktoChatMessage(perkID);
			}
			
			if (gearID) {
				this.actor.geartoChatMessage(gearID);
			}
		}
	}
	
	async toggleUsePerkOnNextRoll(event, target) {
		if (this.actor.isPC) {
			const perkID = target.getAttribute("perk-id");

			this.actor.toggleUsePerkOnNextRoll(perkID);
		}
	}

	async tradeGear(event, target) {
		if (this.actor.isPC) {
			const gearID = target.getAttribute("gear-id");

			this.actor.tradeGear(gearID);
		}
	}
	
	async _onUpdateActor(actor, changes, options, userId) {
		let rerender = false;
		
		//decide if actor update is relevant for this sheet
		if (this.actor.isStory) {
			if (actor?.isPC) {
				if (actor.storyActor == this.actor) {
					if (changes.hasOwnProperty("name")) {
						rerender = true;
					}
					
					if (changes.system) {
						if (changes.system.wounds || changes.system.hasOwnProperty("archetype") || changes.system.death) {
							rerender = true;
						}
						
						if (this.actor.isPrologue) {
							if (changes.system.hasOwnProperty("archetype") || changes.system.hasOwnProperty("aspects") || changes.system.hasOwnProperty("pickedperks")) {
								//rerender for characters for ready check mark
							}
						}
					}
				}
			}
		}
		
		if (this.actor.isPC) {
			if (actor.isStory) {
				if (this.actor.storyActor == actor) {
					if (changes.system) {
						if (changes.system.storyaspects) {
							rerender = true;
						}
						if (changes.system.hasOwnProperty("activeact")) {
							rerender = true;
						}
						if (changes.system.hasOwnProperty("showicononpcsheet")) {
							rerender = true;
						}
					}
				}
			}
		}
		
		return rerender;
	}
	
	async _onUpdateItem(item, changes, options, userId) {
		let rerender = false;
		
		if (this.actor.isPC) {
			if (item == this.actor.archetype) {
				rerender = true;
			}
		}

		if (this.actor.isStory) {
			if (item.parent?.storyActor == this.actor) {
				if (item.canRestorePerScene && changes.system?.usesper?.hasOwnProperty("value")) {
					rerender = true;
				}
			}
		}
		
		return rerender;
	}
}