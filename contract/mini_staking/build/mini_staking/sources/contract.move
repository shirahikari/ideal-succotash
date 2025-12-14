// Copyright (c) Mysten Labs, Inc.
// Modifications Copyright (c) 2024 IOTA Stiftung
// SPDX-License-Identifier: Apache-2.0

/// Simple staking contract for testing - stake and unstake exact amounts
module mini_staking::contract {
  use iota::coin::{Self, Coin};
  use iota::balance::{Self, Balance};
  use iota::iota::IOTA;
  use iota::table::{Self, Table};

  /// Error codes
  const ENoStake: u64 = 1;
  const EInsufficientStake: u64 = 2;

  /// The main staking pool
  public struct StakingPool has key {
    id: UID,
    /// Total amount staked in the pool
    total_staked: u64,
    /// Balance of staked tokens
    staked_balance: Balance<IOTA>,
    /// Map of user addresses to their staked amounts
    stakes: Table<address, u64>,
  }

  /// Initialize and share a new staking pool
  public fun create_pool(ctx: &mut TxContext) {
    let pool = StakingPool {
      id: object::new(ctx),
      total_staked: 0,
      staked_balance: balance::zero(),
      stakes: table::new(ctx),
    };
    transfer::share_object(pool);
  }

  /// Stake tokens into the pool
  public fun stake(
    pool: &mut StakingPool,
    stake_coin: Coin<IOTA>,
    ctx: &mut TxContext
  ) {
    let sender = ctx.sender();
    let stake_amount = coin::value(&stake_coin);

    // Add coin to staked balance
    balance::join(&mut pool.staked_balance, coin::into_balance(stake_coin));

    // Update or create stake record
    if (table::contains(&pool.stakes, sender)) {
      let current_stake = table::borrow_mut(&mut pool.stakes, sender);
      *current_stake = *current_stake + stake_amount;
    } else {
      table::add(&mut pool.stakes, sender, stake_amount);
    };

    // Update total staked
    pool.total_staked = pool.total_staked + stake_amount;
  }

  /// Unstake exact amount of tokens
  public entry fun unstake(
    pool: &mut StakingPool,
    amount: u64,
    ctx: &mut TxContext
  ) {
    let sender = ctx.sender();
    assert!(table::contains(&pool.stakes, sender), ENoStake);

    let staked_amount = table::borrow_mut(&mut pool.stakes, sender);
    assert!(*staked_amount >= amount, EInsufficientStake);

    // Update stake amount
    *staked_amount = *staked_amount - amount;

    // Update total staked
    pool.total_staked = pool.total_staked - amount;

    // Transfer staked tokens back to user
    let unstaked_balance = balance::split(&mut pool.staked_balance, amount);
    let unstaked_coin = coin::from_balance(unstaked_balance, ctx);
    transfer::public_transfer(unstaked_coin, sender);

    // Remove stake record if fully unstaked
    if (*staked_amount == 0) {
      table::remove(&mut pool.stakes, sender);
    };
  }

  /// View function: Get user's staked amount
  public fun get_stake_amount(pool: &StakingPool, user: address): u64 {
    if (!table::contains(&pool.stakes, user)) {
      return 0
    };
    *table::borrow(&pool.stakes, user)
  }

  /// View function: Get total staked in pool
  public fun get_total_staked(pool: &StakingPool): u64 {
    pool.total_staked
  }
}

