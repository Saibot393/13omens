## v1.11.2
- Fixed bug that prevented the credits close button from working once the credit content reached the top of the screen
- Valiant sacrifice is now disabled for harmless rolls

## v1.11.1
- Added perk uses "per scene"
  - If a character has a "per scene" perk, a "Restore per scene perk uses" button will be shown in the story player list
- Gear for archetypes can now be created in bulk by shift-clicking the "+" button
  - For bulk creating, a string of multiple gear names, separated by a ",", can be used

## v1.11.0
- Added closing credits
  - Credits can be started by the GM below the story act title when act 3 is reached or all players are dead
  - Under Story > Credits the duration and the content (writers, artists, special thanks) can be set
  - Background music can be chosen and the credits duration synched to the music duration
- Added house rule settings menu
  - Added house rule "Edge ignored dice do not cause wounds"
- Improved query dialogue ui
- Removed some unnecessary console logs and marked the rest as info
- Added active effect roll behaviour flag `flawignorethreshold`, if number of open wounds is at or below this value, all flaws get ignored
- Inspected rolls are now also printed into the console for more detailed inspection
- Fixed small logic bugs

## v1.10.5
- Added missing translation string
- Fixed edge case logic bug
- Fixed doubled sheet options bug

## v1.10.4
- Several small improvements for render stability

## v1.10.3
- Fixed bug that caused terrible rating to show up as an untranslated string in the roll config

## v1.10.2
- Improved default icons for actors and items
- Small adjustment to roll dialogue
- Fixed ui bug is displaying available archetypes

## v1.10.1
- Fix for setting that was mistakenly set as user instead of world

## v1.10.0
- Added "Active story" tab to give quicker overview over the story state
- Added "Added omen dice" chat message
  - Added setting "Show message when adding omen die" to toggle the message
  - Added setting "Custom omen die added message" to customise the message
- Added story option "Show Icon on PC sheets" to display a small version of the story icon on the pc sheet
- Internal refactor for some ui code

## v1.9.3
- Small ui improvements for roll config and story archetype section

## v1.9.2
- Fixed v13 specific bug

## v1.9.1
- Added "always" option to perk AE activation conditions
- Fixed bug that could occur  when adding specific perk AE flag to pc without archetype

## v1.9.0
- Players can now trade gear with other characters in the same story
- Improved archetype synching
  - PCs will no longer update automatically when the archetype is updated
  - Added a button to the archetype choice to update sections specifically (portrait, perks & gear, background)
  - Fixed some bugs in relation to synching
- Added player selection to automatic story population
- Newly created gear will now start without a maximum quantity
- The pc sheet now shows the number of currently selected gear
- Fixed bug that could cause the image in the token creator to become misaligned
- A few minor ui improvements

## v1.8.4
- Improved archetype subitem data stability

## v1.8.3
- Fix for gear drag and drop bug

## v1.8.2
- Gear can now be dropped into the roll config dialogue to add an edge matching the gear name
- Improved token creator window resize behaviour
- Added file name sanitation for token creator

## v1.8.1
- Added new custom 3D dice for omen and safe dice named "Valiant - Safe dice" and "Despair - Omen dice"
	- These 3D models were kindly made by [Mykhailo Zhylkin](https://mykhailozhylkin.artstation.com/)
- Replaced static warnings in token creator with localised text
- Added hook for act change
- Fixed small ui issue in roll inspection

## v1.8.0
- Added "Make active story" button to story actor Sheet
	- The PCs that are part of the active story will be set as the user characters
	- The story will be made visible to all participating players to view the host omen dice and the dice bag (everything ~else~ *below the dice* is hidden)
- Rolls can now be inspected from the chat via the right-click context menu
	- Rolls that were made before this update by PCs that have since been deleted may show a faulty aspect rating
- The background (color and transparency) can now be set in the token maker dialogue

## v1.7.5
- Fix for omen dice number calculation

## v1.7.4
- small bug fix for edge case in v1.7.3

## v1.7.3
- Perk and Gear can now be dragged out of archetypes into other documents and the world item tab
- Custom themes for dice so nice 3D dice can now be chosen
	- World setting "[DSN] 3D safe dice design" for safe dice
	- World setting "[DSN] 3D omen dice design" for omen dice

## v1.7.2
- Perks and gear can now be sorted alphabetically within archetypes
- New pending news message for upcomming kickstarter launch

## v1.7.1
- Added compatiblity for [Dice So Nice!](https://foundryvtt.com/packages/dice-so-nice/)
- Stopped advance act dialogue spam, only one of these can now be open at a given time

## v1.7.0
- Added Active Effects Condition system:
  - active "when uses left" (default), this active effect is applied while the perk has uses left (or alway active if passive)
  - active "when used up", this active effect is applied while the perk has no uses left
  - active "on next roll", this active effect is applied if the player explicitly activates in for the next roll via the dice symbol in the perk card
- Improved player character update to sync with archetype updates
- Added some utils for future features
- small internal refactor to improve performance

## v1.6.4
- Updated actor roll work flow to allow for easier use in macros
- Only one active roll config can now be open per actor (to prevent ui spam)
- Open roll configs can now be updated from the rolling actor
- Added new flags for inline checks and active effects (`ignoredflaws`, `ignorededges`)

## v1.6.3
- Should a story now have more players than archetypes, archetypes can be chosen more than once
- Some minor internal clean up in the roll config

## v1.6.2
- Changed the way omen flaws are applied to abbide by the the systems rules

## v1.6.1
- Removed padding from portrait boxes
- Added padding to pc background tab and story story tab

## v1.6.0
- Added token creator to create tokens from actor portraits
  - Added setting "Token target directory" to define where created tokens are stored
  - Added setting "Auto token creator" to automatically open the token creator when changing the actors portrait
  - Added setting "Show token creator button" to show a token creator button on the bottom left of the portrait when hovering the portrait of an owned actor
- PCs now sync their portrait to their archetypes portrait unless they have a custom portrait
- Added perk use "per character" for perks that can be used for each character in the current story
- Added a few [active effects](https://github.com/Saibot393/13omens/wiki/Active-effects) flags (`postselectgearcount.perstory`, `postselectgearcount.peract`, `rollbehaviour.edgehnl`)

## v1.5.2
- GMs/Hosts can now restore uses for perks with limited uses per Act/story

## v1.5.1
- GMs can now edit the suggested character traits in the pc sheet
- Fixed bug that could cause the background field in the pc sheet to show the wrong relations/stay empty
- Fixed bug with archetype creation in story actor
- Fixed typo in settings translation

## v1.5.0
- NPC Actor now have an inventory tab
  - NPC Actors now have a "Reveal Description" setting
  - NPC Actors now have a "Can be looted" setting
  - If either of the above is checked all players can double click npc tokens to reveal the respective tab or loot
- Drag and drop transfer of gear will now show a quantity query for the amount of transfered gear (unless quantity is 1)
  - Holding shift during the drop will directly transfer the maximum amount
- Added health state screen border (bound to character)
  - Added setting "Screen border" to set the screen border design or disable it
- Added "is character" check to preperation check to check if a player chose the pc as a character
- Story independent archetypes can now dropped into pc sheets to set the archetype (this will disable story archetype choice until removed)
- Added mirrored roll config for host to alter players roll config
  - Added setting "Show remote roll config" to set when a player roll config is mirrored
- Various internal refactors

## v1.4.1
- Players can now correctly change task risk and task difficulty in the roll config

## v1.4.0
- Added story tab to story actors to store story text and notes
- Portraits of actors and items can now be shown to players by the Host
- Added an optional window with detailed warnings should a host start a story while players are not ready
  - Added setting "Show preperation state check" to disable this window
- Players, archetypes, gear, perks and active effects can now be reordered via drag and drop within sheets
- Refactored some sheet actions and rerender code
- Perks can now be send to chat
- Improved/refactored news system
- Fixed bug that caused active effects creation in archetype embedded perks to fail
- Fixed bug that could cause perks that are no longer picked to still apply their effects

## v1.3.3
- Added basic wiki pages for [active effects](https://github.com/Saibot393/13omens/wiki/Active-effects) and [inline rolls](https://github.com/Saibot393/13omens/wiki/Inline-checks)
- Added roll config short hand
- Cleaned up omen flaw application during rolls
- Added pc read only system key "_activeact" for use in active effects 

## v1.3.2
- Fixed a bug with roll config not being completely respected by the roll config window
- Fixed a bug that causes valid edge configs to be displayed without names
- Added debug info to rolls

## v1.3.1
- Fixed bug that could prevent entered archetype relations to show up the pc background tab if no archetype was selected

## v1.3.0
- Perk can now apply active effects to change attributes (maximum wounds, selectable gear, cheat death amout) and roll modifiers (cheat death threshold, additional (omen)flaws, rerolls, redraws, ...) (detailed explanations/examples will follow shortly)
  - Perks will automatically deactive their active effects if not chosen or if used up
  - Active effects can be copied between perks via drag & drop
- Improved cheat death logic
- Added valiant sacrifice mechanic
- Roll config can now be skipped by holding SHIFT when clicking an aspect
- Added change act banner
  - Added setting to disable change act banner
- Added inline rolling (`@check[aspect_name|{config : here, for : example, taskDifficulty : hard}](check name here)`, detailed explanations/examples will follow shortly)
  - Inline checks can be posted to check by holding CTRL while clicking
- Added short hand for roll config
- Headers in enriched text will now have a more readable color
- Improved perk description enrichment
- Added some debug outputs

## v1.2.1
- remove console spam

## v1.2.0
- Added backstory tabs to archetype and pc sheets
  - PC backstory will be filled in from archetype upon selection
- Improved "is dead" logic for pcs
- Death will now be shown by skulls over/replacing the wound dice
- Hosts can now revive or kill player pcs in the wound-hover-over menu
- Added act menu to set omen dice threshold or if dice should be added when a new act start (menu shows when hovering over prologue)
- Gear can now be send to the chat by clicking the icon next to the name
- Gear can now be dragged from the pc sheet
- Gear can now be created directly from the pc sheet
- Input focus will now persist between sheet rerenders
- Improved/refactored drag and drop logic
  
## v1.1.0
- Fixed bug that prevented the last omen dice from being added to the dice bag
- Fixed bug with take wounds/cheat death buttons on chat rolls
- Improved color choice
- Edges/Flaws in roll config are now clickable at the title
- Transfer arrows in the story sheet are now pinned and have a higher distance
- Improved wound indicator on story sheet
- Small refactor for sheets code

## v1.0.0
- **First full release**
- System news framwork + welcome message
- v13 compatibility verification
- Migration framework
- Better proxy sheet updates
- Sheet drop improvements
- Small ui improvements
- -Small code refactoring

## v0.1.0
- Massive internal refactoring and clean up
- Constants and utils are now in a public name space
- Added uses system to perks
- Added autopopulate pcs to story sheet
- Added safety dialogues to certain actions
- Some css work

## v0.0.0
Innitial release
